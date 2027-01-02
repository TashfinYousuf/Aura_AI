# AI_Companion
# AURA_Companion

## Official project documentation

- [Project overview and architecture](docs/PROJECT_OVERVIEW.md)
- [Documentation index](docs/README.md)

## Development quick reference

Backend: `pip install -r requirements.txt`, then `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT` (Render start command). Frontend: `cd frontend && npm install`, `npm run dev`, `npm run build -- --webpack`, `npm run lint`. Telegram worker: `python backend/run_telegram.py`.

## Security and release posture

Keep GROQ_API_KEY, GEMINI_API_KEY, TELEGRAM_BOT_TOKEN and SD_REMOTE_URL in the host secret store. Review authentication, user-data retention, provider quotas, CORS, webhook/Telegram access and file upload boundaries before production. The Render blueprint declares free plans; availability and always-on guarantees must not be inferred from that declaration.

For architecture, database, API and release details, consult the linked documentation. Source files and runtime OpenAPI are authoritative where this README is intentionally high-level.
