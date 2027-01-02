# AURA — AI Companion Platform — Engineering & Operations

## Product scope
AURA is an AI companion platform with a Next.js frontend, a FastAPI backend and a Telegram polling worker. Provider integrations include Groq and Gemini; optional remote image-generation integration is configured through SD_REMOTE_URL.

## Verified technology and dependencies
Backend Python 3.12, FastAPI/Uvicorn (requirements.txt); frontend Next.js 16, React 19, TypeScript, Tailwind 4, Firebase SDK; Render blueprint defines aura-backend and aura-telegram-bot services.

Dependency manifests reviewed: requirements.txt, frontend/package.json, render.yaml.

## Source map
backend/; frontend/; docs/AURA_ARCHITECTURE.md; docs/AURA_CANON.md; docs/FILM_ENGINE.md; docs/RENDER_24_7_DEPLOYMENT.md; render.yaml.

## Local development
Install: `pip install -r requirements.txt
cd frontend && npm ci`

Run: `cd backend && uvicorn app.main:app --reload
# separate frontend shell:
cd frontend && npm run dev
# Telegram worker (separate process):
python backend/run_telegram.py`

Test/verify: `No repository-wide test command was verified from the root manifests during this pass. Add/confirm backend pytest and frontend lint/typecheck/build scripts before release.`

## API and integrations
FastAPI entrypoint: backend/app/main.py (inspect runtime /docs if enabled). Frontend API integration is under frontend/. Do not infer operation paths without inspecting router registration.

## Persistence and data lifecycle
Firebase SDK is a frontend dependency; verify actual configured Firebase services and backend persistence from environment and source before documenting production data topology.

## Deployment and release
render.yaml defines Render backend and Telegram worker; frontend package scripts provide Next.js build/start. Verify actual linked Render/Vercel projects, environment variables and deployment history separately.

## Threat model and controls
Keep Groq/Gemini/Telegram/remote generation credentials in secret stores. Validate session ownership and authorization on backend endpoints. Apply quotas and timeouts to provider calls, sanitize uploaded media, and isolate bot worker credentials. Verify Firebase security rules; SDK presence does not prove secure configuration.

## Release checklist
- [ ] Re-run documented install using a clean environment and locked dependencies where available.
- [ ] Run tests, type checks, lint and production build that are actually defined by the repository.
- [ ] Verify authn/authz on every privileged API and tenant/user object boundary.
- [ ] Verify secrets are injected from a secret manager and are absent from Git history/artifacts.
- [ ] Review migrations and test backup/restore on disposable data before production changes.
- [ ] Validate provider quotas, timeouts, retry bounds, audit logs and data retention.
- [ ] Confirm deployment project, environment, health checks, persistent storage and rollback procedure.
- [ ] Record deployment ID and live acceptance evidence separately from CI.

## Documentation governance
This is a source-based engineering guide, not a penetration test, compliance attestation, legal opinion, or production readiness certification. Mark every capability as planned, implemented, tested, merged, deployed or live-verified using evidence. Update this document whenever routes, dependencies, data stores or deployment configuration change.
