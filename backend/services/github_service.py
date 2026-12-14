"""
GitHub Intelligence Service
Fetches and analyzes a candidate's GitHub repositories, calculates an activity score,
and uses Groq AI to evaluate their code quality and technical stack.
"""
import os
import re
import time
from ai.json_utils import extract_json
import httpx
from typing import Dict, Any
from dotenv import load_dotenv

from ai.groq_client import generate_text_async

load_dotenv()

GITHUB_ANALYSIS_PROMPT = """
You are a senior technical recruiter and principal engineer. 
Analyze this GitHub developer profile data and return a JSON evaluation.

Username: {username}
Total Repositories: {total_repos}
Top Languages: {languages}
Top Repositories: {top_repos}

Evaluate the following:
1. Tech Stack Overview: Summarize their primary competencies.
2. Strengths: List 2-3 specific technical strengths indicated by their repositories.
3. Areas to Improve: List 2-3 specific recommendations for their portfolio or repository structure.
4. Estimated Level: Junior, Mid-Level, or Senior.
5. Project Highlight: Short positive feedback on their best repository.

RESPONSE FORMAT (STRICT JSON ONLY):
{{
    "tech_stack_summary": "string",
    "strengths": ["string", "string"],
    "areas_to_improve": ["string", "string"],
    "estimated_level": "Junior" | "Mid-Level" | "Senior",
    "project_highlight": "string"
}}
"""

# Simple in-memory cache for fetched GitHub profiles (TTL: 1 hour)
_PROFILE_CACHE: Dict[str, Any] = {}
CACHE_TTL_SECONDS = 3600


def clean_github_username(raw_username: str) -> str:
    """Clean GitHub username input by removing @ or full URLs"""
    if not raw_username:
        return ""
    cleaned = raw_username.strip()
    if "github.com/" in cleaned:
        cleaned = cleaned.split("github.com/")[-1].split("?")[0].split("#")[0].strip("/")
    cleaned = cleaned.lstrip("@").strip()
    if not re.fullmatch(r"[a-zA-Z0-9-]{1,39}", cleaned):
        raise ValueError("Enter a GitHub username or profile URL")
    return cleaned


async def fetch_github_profile(username: str) -> Dict[str, Any]:
    """
    Fetch public repositories and profile stats for a GitHub user with caching
    """
    cleaned_name = clean_github_username(username)
    if not cleaned_name:
        raise ValueError("GitHub username cannot be empty")

    # Check cache
    now = time.time()
    if cleaned_name in _PROFILE_CACHE:
        cached_item = _PROFILE_CACHE[cleaned_name]
        if now - cached_item["timestamp"] < CACHE_TTL_SECONDS:
            return cached_item["data"]

    headers = {
        "Accept": "application/vnd.github.v3+json",
        "User-Agent": "ScoutAI-App"
    }
    token = os.getenv("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"token {token}"
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        user_url = f"https://api.github.com/users/{cleaned_name}"
        user_res = await client.get(user_url, headers=headers)
        
        # If token is invalid/expired (401), fallback to unauthenticated public request
        if user_res.status_code == 401 and "Authorization" in headers:
            del headers["Authorization"]
            user_res = await client.get(user_url, headers=headers)

        if user_res.status_code == 404:
            raise ValueError(f"GitHub user not found: {cleaned_name}")
        if user_res.status_code in (403, 429):
            raise RuntimeError("GitHub access denied or rate limit reached. Please retry later.")
        elif user_res.status_code != 200:
            print(f"GitHub API error: {user_res.status_code} - {user_res.text}")
            raise RuntimeError(f"GitHub API returned status {user_res.status_code}")
            
        user_data = user_res.json()
        
        # Fetch public repositories
        repos_url = f"https://api.github.com/users/{cleaned_name}/repos?per_page=100&sort=updated"
        repos_res = await client.get(repos_url, headers=headers)
        if repos_res.status_code == 401 and "Authorization" in headers:
            del headers["Authorization"]
            repos_res = await client.get(repos_url, headers=headers)
        if repos_res.status_code in (403, 429):
            raise RuntimeError("GitHub access denied or rate limit reached. Please retry later.")
        if repos_res.status_code != 200:
            raise RuntimeError("GitHub repositories could not be retrieved.")
        repos_data = repos_res.json()

        # GitHub search counts indexed public commits on default branches.
        commits = None
        try:
            search = await client.get(
                "https://api.github.com/search/commits",
                params={"q": f"author:{cleaned_name}", "per_page": 1},
                headers=headers,
                timeout=6,
            )
            if search.is_success and not search.json().get("incomplete_results"):
                commits = search.json().get("total_count")
        except httpx.HTTPError:
            pass  # Commit search has a separate quota from repository access.

        result_data = {
            "commits": commits,
            "profile": user_data,
            "repos": repos_data
        }
        _PROFILE_CACHE[cleaned_name] = {"timestamp": now, "data": result_data}
        return result_data

async def analyze_github_profile(username: str) -> Dict[str, Any]:
    """
    Analyze GitHub repositories and profile metrics, and generate AI insights
    """
    try:
        data = await fetch_github_profile(username)
        repos = data["repos"]
        profile = data["profile"]
        
        total_repos = profile.get("public_repos", len(repos))
        
        # 1. Analyze Languages & Stars
        lang_counts = {}
        top_repos = []
        total_stars = 0
        total_forks = 0
        
        for repo in repos:
            if repo.get("fork"):
                continue  # Skip forked repos
                
            total_stars += repo.get("stargazers_count", 0)
            total_forks += repo.get("forks_count", 0)
            
            # Languages
            lang = repo.get("language")
            if lang:
                lang_counts[lang] = lang_counts.get(lang, 0) + 1
                
            # Collect top repos
            top_repos.append({
                "name": repo.get("name"),
                "description": repo.get("description") or "No description",
                "stars": repo.get("stargazers_count", 0),
                "forks": repo.get("forks_count", 0),
                "url": repo.get("html_url")
            })
            
        # Sort top repos by stars desc
        top_repos = sorted(top_repos, key=lambda x: x["stars"], reverse=True)[:5]
        
        # Calculate Language Percentages
        total_valid_langs = sum(lang_counts.values())
        languages_pct = {}
        if total_valid_langs > 0:
            languages_pct = {k: round((v / total_valid_langs) * 100, 1) for k, v in lang_counts.items()}
            
        # 2. Activity Score Calculation (0 - 100)
        repo_points = min(total_repos * 4, 40)
        star_points = min(total_stars * 5, 30)
        fork_points = min((total_forks * 10) + (profile.get("followers", 0) * 2), 30)
        
        activity_score = round(repo_points + star_points + fork_points, 1)
        
        # 3. AI Analysis with Groq (with retry for rate limits)
        prompt = GITHUB_ANALYSIS_PROMPT.format(
            username=username,
            total_repos=total_repos,
            languages=str(languages_pct),
            top_repos=str([{ "name": r["name"], "desc": r["description"] } for r in top_repos])
        )
        
        ai_insights = extract_json(await generate_text_async(prompt, structured=True))
        if not ai_insights.get("tech_stack_summary") or not all(
            isinstance(ai_insights.get(field), list) for field in ("strengths", "areas_to_improve")
        ):
            raise RuntimeError("Incomplete GitHub analysis. Please retry.")

        return {
            "github_username": username,
            "total_repos": total_repos,
            "total_commits": data["commits"],
            "languages": languages_pct,
            "top_repos": top_repos,
            "activity_score": activity_score,
            "analysis": ai_insights
        }
        
    except ValueError as e:
        if "user not found" in str(e).lower():
            print(f"GitHub Analysis Error (User Not Found): {e}")
            raise
        else:
            print(f"GitHub Analysis Error (Value Exception): {e}")
            raise RuntimeError(f"GitHub analysis failed: {str(e)}")
    except RuntimeError as e:
        print(f"GitHub Analysis Error (API): {e}")
        raise
    except Exception as e:
        print(f"GitHub Analysis Error: {e}")
        import traceback
        traceback.print_exc()
        raise RuntimeError(f"GitHub analysis failed: {str(e)}")
