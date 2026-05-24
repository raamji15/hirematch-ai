from datetime import datetime

from pydantic import BaseModel


class ResumeOut(BaseModel):
    id: int
    filename: str
    raw_text: str | None
    parsed_skills: str | None
    ai_improved_text: str | None
    resume_score: int | None
    ai_feedback: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class ResumeImproveRequest(BaseModel):
    achievements: str | None = None
    projects: str | None = None
