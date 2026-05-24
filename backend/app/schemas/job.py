from datetime import datetime

from pydantic import BaseModel


class JobCreate(BaseModel):
    title: str
    company: str
    description: str
    required_skills: str
    experience_years: int | None = None
    salary_range: str | None = None
    location: str | None = None


class JobOut(JobCreate):
    id: int
    recruiter_id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class MatchResult(BaseModel):
    job_id: int
    job_title: str
    company: str
    match_score: float
    missing_skills: list[str]
    matching_skills: list[str]
    summary: str


class CandidateRank(BaseModel):
    candidate_id: int
    candidate_name: str
    match_score: float
    missing_skills: list[str]
    ai_summary: str
    application_id: int | None = None


class ApplicationOut(BaseModel):
    id: int
    job_id: int
    match_score: float | None
    missing_skills: str | None
    ai_summary: str | None
    status: str

    class Config:
        from_attributes = True
