# CampusAI — College Management System

CampusAI is a production-oriented starter application for college administration, attendance, academic insight, and placement readiness. It uses FastAPI, SQLAlchemy, MySQL (SQLite works for local development), React, and a separately trainable scikit-learn model.

## Start locally

1. Copy `.env.example` to `.env` and set a long `SECRET_KEY` and database URL.
2. Backend: `python -m venv .venv`, activate it, `pip install -r backend/requirements.txt`, then `uvicorn backend.app.main:app --reload`.
3. Frontend: `cd frontend`, `npm install`, then `npm run dev`.
4. Browse API docs at `http://localhost:8000/docs`. First admin can be seeded with `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` on startup.

Docker Compose starts the API, MySQL, and frontend. Change all example credentials before deployment. Face attendance is deliberately consent-gated and has a manual fallback. The included performance model is a demo and must not be used for high-stakes decisions.

## Architecture

- `backend/app`: API routes, auth, configuration, ORM models, database, and service layer.
- `frontend`: React + Tailwind dashboard with login, role-aware navigation, live API data, and responsive charts.
- `ai_models`: sample data and isolated training/inference helpers. Model outputs are advisory demo estimates.
- `database`: MySQL schema reference.
- `uploads`: private upload storage; never serve this directory publicly.
- `documentation`: API/security/data notes.

API uses `/api/v1`. Roles: `admin`, `teacher`, `student`. Database tables are created on startup for the starter; production deployments should adopt Alembic migrations before schema evolution.
