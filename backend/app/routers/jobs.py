from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.auth import get_current_user, require_role
from app.database import get_db
from app.models import Application, Job, Profile, Resume, User, UserRole
from app.schemas.job import (
    ApplicationOut,
    CandidateRank,
    JobCreate,
    JobOut,
    MatchResult,
)
from app.services.ai.matching_agent import match_candidate_to_job, rank_candidate_for_recruiter

router = APIRouter(prefix="/api/jobs", tags=["jobs"])


@router.get("/", response_model=list[JobOut])
def list_jobs(db: Session = Depends(get_db)):
    jobs = db.query(Job).filter(Job.is_active == True).order_by(Job.created_at.desc()).all()
    return [JobOut.model_validate(j) for j in jobs]


@router.post("/", response_model=JobOut)
def create_job(
    payload: JobCreate,
    user: User = Depends(require_role("recruiter")),
    db: Session = Depends(get_db),
):
    job = Job(recruiter_id=user.id, **payload.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    return JobOut.model_validate(job)


@router.get("/my-postings", response_model=list[JobOut])
def my_postings(
    user: User = Depends(require_role("recruiter")),
    db: Session = Depends(get_db),
):
    jobs = db.query(Job).filter(Job.recruiter_id == user.id).order_by(Job.created_at.desc()).all()
    return [JobOut.model_validate(j) for j in jobs]


@router.get("/match/recommendations", response_model=list[MatchResult])
async def job_recommendations(
    user: User = Depends(require_role("student")),
    db: Session = Depends(get_db),
):
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == user.id)
        .order_by(Resume.created_at.desc())
        .first()
    )
    if not resume or not resume.raw_text:
        raise HTTPException(status_code=400, detail="Upload a resume first")

    prof = db.query(Profile).filter(Profile.user_id == user.id).first()
    profile_skills = prof.skills if prof else ""
    jobs = db.query(Job).filter(Job.is_active == True).limit(20).all()
    results: list[MatchResult] = []

    for job in jobs:
        match = await match_candidate_to_job(
            resume.raw_text,
            profile_skills or resume.parsed_skills or "",
            job.title,
            job.description,
            job.required_skills,
        )
        missing = match.get("missing_skills", [])
        matching = match.get("matching_skills", [])
        results.append(
            MatchResult(
                job_id=job.id,
                job_title=job.title,
                company=job.company,
                match_score=float(match.get("match_score", 0)),
                missing_skills=missing if isinstance(missing, list) else [],
                matching_skills=matching if isinstance(matching, list) else [],
                summary=match.get("summary", ""),
            )
        )

    results.sort(key=lambda x: x.match_score, reverse=True)
    return results[:10]


@router.get("/{job_id}", response_model=JobOut)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return JobOut.model_validate(job)


@router.post("/{job_id}/apply", response_model=ApplicationOut)
async def apply_to_job(
    job_id: int,
    resume_id: int | None = Query(None),
    user: User = Depends(require_role("student")),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id, Job.is_active == True).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    resume = None
    if resume_id:
        resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == user.id).first()
    if not resume:
        resume = (
            db.query(Resume)
            .filter(Resume.user_id == user.id)
            .order_by(Resume.created_at.desc())
            .first()
        )
    if not resume or not resume.raw_text:
        raise HTTPException(status_code=400, detail="Upload a resume before applying")

    prof = db.query(Profile).filter(Profile.user_id == user.id).first()
    profile_skills = prof.skills if prof else ""

    result = await match_candidate_to_job(
        resume.raw_text,
        profile_skills or resume.parsed_skills or "",
        job.title,
        job.description,
        job.required_skills,
    )

    missing = result.get("missing_skills", [])
    app = Application(
        job_id=job.id,
        candidate_id=user.id,
        resume_id=resume.id,
        match_score=float(result.get("match_score", 0)),
        missing_skills=", ".join(missing) if isinstance(missing, list) else str(missing),
        ai_summary=result.get("summary", ""),
    )
    db.add(app)
    db.commit()
    db.refresh(app)
    return ApplicationOut.model_validate(app)


@router.get("/{job_id}/candidates", response_model=list[CandidateRank])
async def rank_candidates(
    job_id: int,
    user: User = Depends(require_role("recruiter")),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id, Job.recruiter_id == user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    applications = db.query(Application).filter(Application.job_id == job_id).all()
    ranked: list[CandidateRank] = []

    for app in applications:
        candidate = db.query(User).filter(User.id == app.candidate_id).first()
        resume = db.query(Resume).filter(Resume.id == app.resume_id).first() if app.resume_id else None
        if not resume:
            resume = (
                db.query(Resume)
                .filter(Resume.user_id == app.candidate_id)
                .order_by(Resume.created_at.desc())
                .first()
            )
        if not resume or not resume.raw_text:
            continue

        result = await rank_candidate_for_recruiter(
            resume.raw_text, job.title, job.description, job.required_skills
        )
        missing = result.get("missing_skills", [])
        ranked.append(
            CandidateRank(
                candidate_id=candidate.id,
                candidate_name=candidate.full_name,
                match_score=float(result.get("match_score", app.match_score or 0)),
                missing_skills=missing if isinstance(missing, list) else [],
                ai_summary=result.get("summary", app.ai_summary or ""),
                application_id=app.id,
            )
        )

    ranked.sort(key=lambda x: x.match_score, reverse=True)
    return ranked
