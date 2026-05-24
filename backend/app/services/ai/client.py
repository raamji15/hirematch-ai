import json
import re

from openai import OpenAI

from app.config import settings

_client: OpenAI | None = None


def get_client() -> OpenAI | None:
    global _client
    if not settings.openai_api_key:
        return None
    if _client is None:
        _client = OpenAI(api_key=settings.openai_api_key)
    return _client


def _mock_json_fallback(prompt_hint: str) -> dict:
    """Deterministic fallback when OpenAI is not configured."""
    return {
        "improved_bullets": [
            "Led a cross-functional team to deliver a full-stack web application, improving load time by 40%.",
            "Built REST APIs with FastAPI and PostgreSQL, serving 10k+ monthly active users.",
            "Implemented CI/CD pipelines reducing deployment time from 2 hours to 15 minutes.",
        ],
        "resume_score": 72,
        "feedback": "Add quantified metrics to each bullet. Include more role-specific keywords from target job descriptions.",
        "match_score": 68.5,
        "missing_skills": ["Docker", "AWS", "Kubernetes"],
        "matching_skills": ["Python", "React", "PostgreSQL", "FastAPI"],
        "summary": "Strong full-stack foundation with room to grow in cloud/DevOps skills for this role.",
    }


async def chat_json(system: str, user: str) -> dict:
    client = get_client()
    if client is None:
        return _mock_json_fallback(user)

    response = client.chat.completions.create(
        model=settings.openai_model,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        response_format={"type": "json_object"},
        temperature=0.3,
    )
    content = response.choices[0].message.content or "{}"
    try:
        return json.loads(content)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", content, re.DOTALL)
        if match:
            return json.loads(match.group())
        return _mock_json_fallback(user)
