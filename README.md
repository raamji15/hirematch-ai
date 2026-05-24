# HireMatch AI

**Phase 1 MVP** — AI Resume + Job Matching Platform for fresh graduates and recruiters.

Prove that AI improves hiring: resume optimization, job matching, skill gaps, and recruiter candidate ranking.

## Architecture

| Layer | Stack |
|-------|--------|
| Frontend | Next.js 16, TypeScript, Tailwind CSS |
| API | FastAPI (Python) |
| Database | PostgreSQL |
| AI | OpenAI API (with mock fallback when no key) |

### AI Workflows (not full agents yet)

1. **Resume Agent** — rewrite bullets, score resume, feedback
2. **Matching Agent** — match %, missing/matching skills, summary
3. **Recruiter ranking** — rank applicants with AI summaries

## Quick start

### 1. Environment

```bash
cp .env.example .env
# Optional: set OPENAI_API_KEY for real AI responses
```

### 2. Start database + API (Docker)

```bash
docker compose up -d
```

API: http://localhost:8000  
Docs: http://localhost:8000/docs

### 3. Seed demo jobs

```bash
cd backend
pip install -r requirements.txt
python seed.py
```

Demo recruiter: `recruiter@demo.com` / `demo1234`

### 4. Frontend

```bash
cd frontend
cp .env.local.example .env.local  # or: echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm install
npm run dev
```

App: http://localhost:3000

## Student flow

1. Sign up as **student**
2. Complete **profile** (skills, education, projects)
3. **Upload PDF resume** → run AI improve
4. View **job matches** with scores and missing skills
5. **Apply** — application stored with AI match data

## Recruiter flow

1. Sign up as **recruiter** (or use demo account)
2. **Post a job**
3. Open **My jobs** → select job → see **AI-ranked candidates**

## Project structure

```
hirematch-ai/
├── frontend/          # Next.js app
├── backend/
│   └── app/
│       ├── routers/   # auth, profiles, resumes, jobs
│       ├── services/  # PDF parsing, AI agents
│       └── models/    # SQLAlchemy models
├── docker-compose.yml
└── README.md
```

## Roadmap (later phases)

- [ ] Google OAuth (Clerk/Supabase Auth)
- [ ] Vector DB for semantic search
- [ ] Interview agent (text → voice)
- [ ] Career coach / course recommendations
- [ ] Analytics dashboard

## Deployment

- **Frontend**: Vercel (`NEXT_PUBLIC_API_URL` → production API)
- **Backend**: Railway / Render
- **DB**: Supabase PostgreSQL or managed Postgres
