import json
import os
from pathlib import Path
from dotenv import load_dotenv
from groq import AsyncGroq, APIError

env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b"
FALLBACK_MODELS = [
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
]


def groq_model_name() -> str:
    return os.getenv("GROQ_MODEL", DEFAULT_GROQ_MODEL)


def _require_api_key() -> str:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY is not configured")
    return api_key


async def generate_text_async(prompt: str, *, temperature: float = 0.2, structured: bool = False) -> str:
    models = dict.fromkeys([groq_model_name(), *FALLBACK_MODELS])
    async with AsyncGroq(api_key=_require_api_key(), timeout=25, max_retries=0) as client:
        for model in models:
            try:
                response = await client.chat.completions.create(
                    model=model,
                    messages=[{"role": "user", "content": prompt}],
                    temperature=temperature,
                    max_tokens=4096,
                    response_format={"type": "json_object" if structured else "text"},
                )
            except APIError:
                continue
            choice = response.choices[0]
            if choice.finish_reason == "stop" and choice.message.content:
                if structured:
                    try:
                        if not isinstance(json.loads(choice.message.content), dict):
                            continue
                    except json.JSONDecodeError:
                        continue
                return choice.message.content

    raise RuntimeError("AI analysis is unavailable. Please try again later.")
