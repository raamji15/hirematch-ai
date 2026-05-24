from app.services.ai.client import chat_json


MATCH_SYSTEM = """You are a hiring matching engine. Compare candidate resume/profile to job description.
Return JSON only with keys:
- match_score: float 0-100
- missing_skills: array of strings (skills candidate lacks for this role)
- matching_skills: array of strings (skills candidate has)
- summary: 2-3 sentence recruiter-ready summary
"""


async def match_candidate_to_job(
    resume_text: str,
    profile_skills: str,
    job_title: str,
    job_description: str,
    required_skills: str,
) -> dict:
    user_prompt = f"""Job: {job_title}
Required skills: {required_skills}
Description: {job_description[:4000]}

Candidate resume:
{resume_text[:5000]}

Profile skills: {profile_skills or "N/A"}"""
    return await chat_json(MATCH_SYSTEM, user_prompt)


RANK_SYSTEM = """You are a recruiter assistant. Given one candidate resume and job, produce a concise ranking summary.
Return JSON with keys: match_score (0-100), missing_skills (array), summary (2 sentences for recruiter)."""


async def rank_candidate_for_recruiter(
    resume_text: str,
    job_title: str,
    job_description: str,
    required_skills: str,
) -> dict:
    user_prompt = f"""Job: {job_title}
Skills: {required_skills}
Description: {job_description[:3000]}

Resume:
{resume_text[:4000]}"""
    return await chat_json(RANK_SYSTEM, user_prompt)
