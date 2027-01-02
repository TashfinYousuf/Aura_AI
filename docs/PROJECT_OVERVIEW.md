# AURA AI Companion — Project Overview

## Product scope
AURA is an AI companion project with a Python backend, Next.js frontend, Telegram worker and Render blueprint. The repository also contains authored product, visual identity, film-engine and deployment notes under docs/.

## Technology and dependencies
Backend: Python requirements.txt; frontend: Next.js 16, React 19, TypeScript, Firebase client, Axios, Recharts and Tailwind CSS 4. Render blueprint defines aura-backend and aura-telegram-bot services.

## Repository map
`backend/` (API and Telegram worker); `frontend/` (Next.js application); `docs/` (architecture, canon, visual identity, film engine and deployment notes); `render.yaml` (Render service blueprint); `Dockerfile` and `Dockerfile.telegram`.

## Development commands
Backend: `pip install -r requirements.txt`, then `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT` (Render start command). Frontend: `cd frontend && npm install`, `npm run dev`, `npm run build -- --webpack`, `npm run lint`. Telegram worker: `python backend/run_telegram.py`.

## Testing and quality assurance
No canonical test command was established from the inspected root manifest; add and document backend/frontend automated test suites and CI gates.

## Security architecture and operational risks
Keep GROQ_API_KEY, GEMINI_API_KEY, TELEGRAM_BOT_TOKEN and SD_REMOTE_URL in the host secret store. Review authentication, user-data retention, provider quotas, CORS, webhook/Telegram access and file upload boundaries before production. The Render blueprint declares free plans; availability and always-on guarantees must not be inferred from that declaration.

## Deployment and operations
Use checked-in deployment manifests only as configuration declarations. Verify the actual hosting project, environment variables, persistent storage, health checks, backups, observability and rollback path before claiming deployment. Keep credentials out of Git and use separate development, staging and production secrets.

## Documentation truth standard
This document summarizes the inspected source and manifests. It is not a security certification or production-readiness attestation. Distinguish implemented, tested, merged, deployed and live-verified. Update this file whenever API contracts, dependencies, data models, deployment topology or security controls change.
