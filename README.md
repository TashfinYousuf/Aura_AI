# AURA — Identity-Centred AI Companion

> A modular AI companion with identity/persona configuration, cognitive conversation pipelines, persistent memory, vision and creator-oriented workflows.

## Overview
This repository contains the current implementation and supporting engineering assets. Evaluate capabilities against source, configuration and test evidence on the target branch; roadmap language is not proof of completion.

## Capability areas
- A modular AI companion with identity/persona configuration, cognitive conversation pipelines, persistent memory, vision and creator-oriented workflows..

## Technology
Python backend; modular brain, memory, vision, creator and film engines; database/vector adapters; Telegram integration.

## Documentation
- [Documentation index](docs/README.md)
- [Engineering, architecture and security notes](docs/ENGINEERING_AND_PRODUCT_NOTES.md)

## Development
Inspect dependency manifests, environment examples, CI workflows and any `AGENTS.md` before changing code. Use isolated local resources and sanitized test data. Run configured lint, type-check, tests and build before proposing a release.

## Security
- Identity and memory leakage.
- Prompt injection.
- Unsafe tool execution.
- Provider secrets.
- Retention and deletion controls..
Never commit secrets, production data, private keys, credentials or unredacted user records. Treat model output and external content as untrusted. Enforce authorization server-side and require human approval for consequential actions.

## Status
This README describes source-level scope. It does not claim that every capability is production-enabled, deployed, certified or generally available. Confirm deployment and external integrations independently.
