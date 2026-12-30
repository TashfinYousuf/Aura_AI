# AURA AI

**Identity-aware conversational, creative and multimodal AI systems.**

AURA is an experimental AI companion architecture organized around identity, cognition, memory, voice, visual generation and creative workflows. Its backend is divided into domain-oriented packages.

## System map

| Domain | Source areas |
|---|---|
| Identity | `backend/app/Aura/Identity`, `backend/app/identity` |
| Cognition | `backend/app/Aura/brain` |
| Memory | `backend/app/Aura/memory`, `backend/app/services/*memory*` |
| Tools | `backend/app/Aura/tools` |
| Vision/media | `backend/app/Aura/vision`, visual services |
| Voice | `backend/app/services/voice*`, `backend/app/routers/voice.py` |
| API and persistence | `backend/app/main.py`, routers, database |

The repository includes Docker and Render deployment definitions, automated tests, identity configuration, model files and generated media.

## Architecture principles

1. Version persona/identity configuration and enforce identity constraints.
2. Keep planning, routing, generation, critique and response realization separable.
3. Separate durable user memory, episodic events and open conversational loops.
4. Require tool allowlists, schema validation, authorization and audit events.
5. Prevent cross-user memory and private reference-asset leakage.
6. Evaluate identity consistency, refusal behavior, privacy and output quality.

## Development

Review `Dockerfile`, `render.yaml`, `requirements.txt` and `backend/app/core/config.py` for the canonical runtime and environment variables. A container can be built with:

```bash
docker build -t aura-ai .
docker run --rm --env-file .env -p 8000:8000 aura-ai
```

Run tests from the configured Python environment:

```bash
pytest backend/tests
```

## Security and privacy

Never commit secrets, real user conversations or private identity data. Restrict generated media to authorized users. Apply rate limits to model/tool execution. Review model and media artefacts for privacy, licensing and storage implications before distribution.

## Status

Experimental multimodal AI system. Deployment manifests and test files do not independently establish production readiness.

Part of the HRT Labs research and product portfolio.
