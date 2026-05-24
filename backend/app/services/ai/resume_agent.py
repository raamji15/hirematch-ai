from app.services.ai.client import chat_json


RESUME_SYSTEM = """You are an expert resume coach for fresh graduates and early-career candidates.
Return JSON only with keys:
- improved_bullets: array of 4-6 ATS-friendly bullet points
- resume_score: integer 0-100
- feedback: string with 2-3 specific improvement tips
"""


async def improve_resume(
    raw_text: str,
    achievements: str | None = None,
    projects: str | None = None,
) -> dict:
    user_prompt = f"""Resume text:
{raw_text[:6000]}

Additional achievements: {achievements or "N/A"}
Additional projects: {projects or "N/A"}

Rewrite bullets to be impact-focused with metrics where possible."""
    return await chat_json(RESUME_SYSTEM, user_prompt)
