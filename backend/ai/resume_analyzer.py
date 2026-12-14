"""
AI Resume Analysis service using Groq
"""
from ai.json_utils import extract_json
from dotenv import load_dotenv

from ai.groq_client import generate_text_async

load_dotenv()

RESUME_ANALYSIS_PROMPT = """
You are a senior recruiter and ATS expert at a top-tier tech company (like Google, Stripe, or Vercel).
Analyze the following resume text and provide a detailed JSON response.

The resume text:
{resume_text}

Analyze based on:
1. ATS Score (0-100) based on structure, keywords, and readability.
2. Grammar and readability quality.
3. Specific strengths (list of 3-5).
4. Specific areas to improve (list of 3-5).
5. Bullet point fixes: Identify 2 weak bullet points and rewrite them in a results-oriented, recruiter-ready style.
6. Identify 3-5 missing technical skills that would benefit someone with this background.
7. Predict the user's primary role type (e.g. SDE, Frontend, Data Science).

RESPONSE FORMAT (STRICT JSON ONLY):
{{
    "ats_score": number,
    "readability_score": "High" | "Medium" | "Low",
    "grammar_score": "95/100",
    "percentile": number,
    "role_type": "string",
    "strengths": ["string", "string"],
    "weaknesses": ["string", "string"],
    "missing_skills": ["string", "string"],
    "detailed_analysis": {{
        "executive_summary": "string (1-2 paragraphs of overall summary)",
        "pros_analysis": "string (detailed paragraph explaining the specific strengths)",
        "cons_analysis": "string (detailed paragraph explaining the specific weaknesses and how to fix them)"
    }},
    "bullet_fixes": [
        {{ "before": "string", "after": "string" }}
    ]
}}
"""

async def analyze_resume_with_ai(resume_text: str):
    """
    Send resume text to Groq for structured analysis
    """
    prompt = RESUME_ANALYSIS_PROMPT.format(resume_text=resume_text[:10000])
    result = extract_json(await generate_text_async(prompt, structured=True))
    if not isinstance(result, dict) or not isinstance(result.get("ats_score"), (int, float)):
        raise ValueError("Incomplete resume analysis")
    if not 0 <= result["ats_score"] <= 100:
        raise ValueError("Invalid ATS score")
    result["ats_score"] = round(result["ats_score"])
    return result
