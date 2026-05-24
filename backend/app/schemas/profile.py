from pydantic import BaseModel


class ProfileUpdate(BaseModel):
    headline: str | None = None
    bio: str | None = None
    education: str | None = None
    skills: str | None = None
    projects: str | None = None
    github_url: str | None = None
    portfolio_url: str | None = None
    location: str | None = None


class ProfileOut(ProfileUpdate):
    id: int
    user_id: int

    class Config:
        from_attributes = True
