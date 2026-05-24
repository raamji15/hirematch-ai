from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth, jobs, profiles, resumes

app = FastAPI()

# =========================
# CORS (STRICT FIX)
# =========================
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# ROUTES
# =========================
app.include_router(auth.router, prefix="/api/auth")
app.include_router(jobs.router, prefix="/api/jobs")
app.include_router(profiles.router, prefix="/api/profiles")
app.include_router(resumes.router, prefix="/api/resumes")


@app.get("/")
def root():
    return {"message": "API running"}
