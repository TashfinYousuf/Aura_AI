# AURA — Identity-Centred AI Companion — Engineering & Product Notes

## Purpose
A modular AI companion with identity/persona configuration, cognitive conversation pipelines, persistent memory, vision and creator-oriented workflows.

## Codebase map
- `backend/app/Aura/brain`
- `backend/app/Aura/memory`
- `backend/app/Aura/vision`
- `backend/app/Aura/creator`
- `backend/app/Aura/film`
- `backend/app/core/security.py`

## System boundaries
Python backend; modular brain, memory, vision, creator and film engines; database/vector adapters; Telegram integration.

## Capability inventory
A modular AI companion with identity/persona configuration, cognitive conversation pipelines, persistent memory, vision and creator-oriented workflows.

## Security and threat model
- Identity and memory leakage.
- Prompt injection.
- Unsafe tool execution.
- Provider secrets.
- Retention and deletion controls..

## Engineering principles
- Treat external input, retrieved documents, webhook payloads and model output as untrusted.
- Enforce authorization server-side at every resource boundary; never rely on UI hiding.
- Keep secrets in deployment secret stores; commit only sanitized environment placeholders.
- Apply timeouts, bounded retries, rate limits, idempotency and structured errors to external calls.
- Log security events without credentials, tokens or unnecessary personal data.
- Test migrations, backup/restore, authorization boundaries and tenant isolation.
- Require human approval for consequential, destructive, financial or security-sensitive actions.

## Development and verification
1. Read repository agent instructions, dependency manifests, environment examples and CI workflows.
2. Use an isolated local environment and disposable test data.
3. Install dependencies using the lockfile and documented package manager.
4. Run configured lint, type-check, unit/integration tests and production build.
5. Add regression tests for bug fixes and authorization boundaries.
6. Never point local tests at production databases, accounts or external systems.

Exact commands must be derived from checked-in manifests/workflows; they are not guessed in this baseline.

## Release gates
- [ ] Scope and acceptance criteria reviewed.
- [ ] Threat model and data classification updated.
- [ ] Migrations reviewed and tested on disposable data.
- [ ] Tests, static checks and build pass on the release commit.
- [ ] Secrets and dependency scans reviewed.
- [ ] Deployment environment and rollback path confirmed.
- [ ] Post-deploy health and critical user journeys verified.

## Evidence policy
This document is a source-tree baseline, not a production-readiness attestation. A module existing does not prove a feature is complete, enabled, secure, deployed or generally available. Record claims with evidence and verification date.
