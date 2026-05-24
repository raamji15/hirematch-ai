import os
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.config import settings
from app.database import get_db
from app.models import Resume, User
from app.schemas.resume import ResumeImproveRequest, ResumeOut
from app.services.ai.resume_agent import improve_resume
from app.services.resume.parser import extract_skills_from_text, extract_text_from_pdf

router = APIRouter(prefix="/api/resumes", tags=["resumes"])


@router.get("/", response_model=list[ResumeOut])
def list_resumes(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    resumes = db.query(Resume).filter(Resume.user_id == user.id).order_by(Resume.created_at.desc()).all()
    return [ResumeOut.model_validate(r) for r in resumes]


@router.post("/upload", response_model=ResumeOut)
async def upload_resume(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    safe_name = f"{user.id}_{uuid.uuid4().hex}.pdf"
    file_path = upload_dir / safe_name

    content = await file.read()
    file_path.write_bytes(content)

    try:
        raw_text = extract_text_from_pdf(str(file_path))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not parse PDF: {e}")

    skills = extract_skills_from_text(raw_text)
    resume = Resume(
        user_id=user.id,
        filename=file.filename,
        raw_text=raw_text,
        parsed_skills=", ".join(skills),
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return ResumeOut.model_validate(resume)


@router.post("/{resume_id}/improve", response_model=ResumeOut)
async def improve_resume_endpoint(
    resume_id: int,
    body: ResumeImproveRequest | None = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == user.id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    if not resume.raw_text:
        raise HTTPException(status_code=400, detail="Resume has no extracted text")

    result = await improve_resume(
        resume.raw_text,
        achievements=body.achievements if body else None,
        projects=body.projects if body else None,
    )
    bullets = result.get("improved_bullets", [])
    resume.ai_improved_text = "\n".join(f"• {b}" for b in bullets)
    resume.resume_score = int(result.get("resume_score", 0))
    resume.ai_feedback = result.get("feedback", "")
    db.commit()
    db.refresh(resume)
    return ResumeOut.model_validate(resume)
