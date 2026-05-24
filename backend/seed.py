"""Seed sample jobs for demo. Run: python seed.py (with DB running)."""
from app.database import SessionLocal, Base, engine
from app.models import Job, User, UserRole, Profile
from app.auth import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()

recruiter = db.query(User).filter(User.email == "recruiter@demo.com").first()
if not recruiter:
    recruiter = User(
        email="recruiter@demo.com",
        hashed_password=hash_password("demo1234"),
        full_name="Demo Recruiter",
        role=UserRole.recruiter,
    )
    db.add(recruiter)
    db.flush()
    db.add(Profile(user_id=recruiter.id))

if db.query(Job).count() == 0:
    jobs = [
        Job(
            recruiter_id=recruiter.id,
            title="Junior Full Stack Developer",
            company="TechStart Inc",
            description="Build React/Next.js frontends and FastAPI backends. Work with PostgreSQL and deploy to cloud.",
            required_skills="Python, React, PostgreSQL, Git, REST APIs",
            experience_years=0,
            salary_range="$65k–$80k",
            location="Remote",
        ),
        Job(
            recruiter_id=recruiter.id,
            title="ML Engineering Intern",
            company="AI Labs",
            description="Assist with NLP pipelines, embeddings, and model evaluation for hiring products.",
            required_skills="Python, Machine Learning, NLP, PyTorch, SQL",
            experience_years=0,
            salary_range="$30/hr",
            location="San Francisco, CA",
        ),
        Job(
            recruiter_id=recruiter.id,
            title="DevOps Associate",
            company="CloudScale",
            description="Maintain CI/CD, Docker containers, and AWS infrastructure for SaaS products.",
            required_skills="Docker, AWS, Kubernetes, Linux, CI/CD",
            experience_years=1,
            salary_range="$70k–$90k",
            location="Hybrid - NYC",
        ),
    ]
    db.add_all(jobs)

db.commit()
print("Seed complete. Demo recruiter: recruiter@demo.com / demo1234")
db.close()
