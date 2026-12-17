# Changelog

All notable changes to **LIKHI** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2026-12-17
### Added
- **Documentation, Controls, Version Control & Traceability** section in `PROMPT.md` covering full artifact lifecycles, scope/schedule/risk/quality controls, and explicit document versioning (`v0.1`, `v0.2`, `v1.0`, `v1.1`).
- `[MoM / Decision Log — Project & Delivery Governance]` channel label.
- `templates/mom-template.md` and `templates/rtm-template.md`.

## [0.2.0] - 2026-12-17
### Added
- **Automatic Tooling & Delivery Stack Assignment** in `PROMPT.md` and `docs/ARCHITECTURE.md` (Jira/Azure DevOps, Confluence, requirement/test matrices, BPMN/UML, RAID/CR logs, steering decks) without prompting the user to pick tools.
- Explicit role-based team composition details in the onboarding prompt.

### Changed
- Refined dialogue, coaching modes (Guided Learning, Hands-On Simulation, Interview Practice), and session opening instructions in `PROMPT.md`.

## [0.1.0] - 2026-12-17
### Added
- Initial project setup in `likhi/`.
- Canonical orchestrator system prompt in `PROMPT.md`.
- Project overview and quick-start guide in `README.md`.
- Simulation architecture and framework documentation in `docs/ARCHITECTURE.md` and `docs/FRAMEWORKS.md`.
- Deliverable templates in `templates/` (`use-case-template.md`, `user-story-template.md`, `raid-log-template.md`, `change-request-template.md`).
