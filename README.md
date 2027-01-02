# AI_Companion
# AURA_Companion

---

# AURA — AI Companion Platform

AURA is an AI companion platform with a Next.js frontend, a FastAPI backend and a Telegram polling worker. Provider integrations include Groq and Gemini; optional remote image-generation integration is configured through SD_REMOTE_URL.

## Technology stack
Backend Python 3.12, FastAPI/Uvicorn (requirements.txt); frontend Next.js 16, React 19, TypeScript, Tailwind 4, Firebase SDK; Render blueprint defines aura-backend and aura-telegram-bot services.

## Quick start
```bash
pip install -r requirements.txt
cd frontend && npm ci
cd backend && uvicorn app.main:app --reload
# separate frontend shell:
cd frontend && npm run dev
# Telegram worker (separate process):
python backend/run_telegram.py
```

## Tests and verification
```bash
No repository-wide test command was verified from the root manifests during this pass. Add/confirm backend pytest and frontend lint/typecheck/build scripts before release.
```

## API and integration surface
FastAPI entrypoint: backend/app/main.py (inspect runtime /docs if enabled). Frontend API integration is under frontend/. Do not infer operation paths without inspecting router registration.

## Data and migrations
Firebase SDK is a frontend dependency; verify actual configured Firebase services and backend persistence from environment and source before documenting production data topology.

## Deployment
render.yaml defines Render backend and Telegram worker; frontend package scripts provide Next.js build/start. Verify actual linked Render/Vercel projects, environment variables and deployment history separately.

## Architecture map
backend/; frontend/; docs/AURA_ARCHITECTURE.md; docs/AURA_CANON.md; docs/FILM_ENGINE.md; docs/RENDER_24_7_DEPLOYMENT.md; render.yaml.

## Security and operational boundaries
Keep Groq/Gemini/Telegram/remote generation credentials in secret stores. Validate session ownership and authorization on backend endpoints. Apply quotas and timeouts to provider calls, sanitize uploaded media, and isolate bot worker credentials. Verify Firebase security rules; SDK presence does not prove secure configuration.

## Documentation
- [Official documentation index](docs/README.md)
- [Architecture, engineering and operations](docs/ENGINEERING_AND_OPERATIONS.md)

Existing product/brand docs and architecture notes are in docs/; preserve them and use the new index as the navigation entry point.

> Documentation describes checked-in source and configuration. It is not proof of production deployment, certification, or live service health. Re-verify commands and environment-specific claims against the release commit.
