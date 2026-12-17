# LIKHI — Interactive Multi-Agent BA & PM Training Simulator

**LIKHI** is an interactive, multi-agent training simulator designed to prepare **fresh graduates** and **experienced professionals (3+ years)** to excel as **Business Analysts (BAs)**, **Project Managers (PMs)**, or **dual BA/PMs** on real-world IT client implementations.

---

## Key Features

- **Strict 4-Gate Onboarding:** Locks onto a specific **Domain**, **Primary Role Focus** (`BA`, `PM`, or `Both BA + PM`), **Target Skill Set**, and **Experience Level** (`Fresher / Beginner`, `Intermediate`, `Advanced`, `3+ Years Experienced`, or `Interview-Focused`) before any simulated work begins.
- **Realistic Multi-Agent Delivery Organization:** Simulates a live IT delivery team across multiple channels (`Live Meet`, `Team Chat`, `Email`, `Steering Committee Review`, `Senior BA Mentor`, `Interview Panel`) with natural workplace dialogue and **productive disagreement**.
- **Dynamic Team Composition:** Automatically adapts team members (Project Manager, Delivery Manager, Lead BA, Solution Architect, QA/UAT Lead, Client Stakeholders) based on the chosen role.
- **Scenario Continuity & Delivery Models:** Maintains one domain and client scenario end-to-end, scaling project size, regional context, milestone durations, and delivery model (Scrum, Iterative Agile, Hybrid/Waterfall).
- **80% Checkpoint Threshold & Socratic Coaching:** Advances milestones only when the learner scores **≥ 80%**, providing exact scores, gap analysis, mentor modeling, and retry loops.
- **Established Frameworks Only:** Grounded in **BABOK**, **PMI/PMBOK**, **Agile/Scrum**, **UML**, **BPMN**, **Real-Time Use Cases**, and **MoSCoW prioritization**.

---

## Repository Structure

```text
likhi/
├── README.md                          # Project overview and quick start
├── PROMPT.md                          # Canonical LIKHI orchestrator system prompt
├── CHANGELOG.md                       # Version history (SemVer)
├── .gitignore                         # Git ignore rules
├── docs/
│   ├── ARCHITECTURE.md                # Multi-agent orchestration, channels, and progression rules
│   └── FRAMEWORKS.md                  # Supported BA/PM standards and deliverable guidelines
└── templates/
    ├── use-case-template.md           # Real-time use case specification template
    ├── user-story-template.md         # Agile user story & acceptance criteria template
    ├── raid-log-template.md           # Risks, Assumptions, Issues, Dependencies log
    ├── change-request-template.md     # Scope/timeline/budget change request template
    ├── mom-template.md                # Minutes of Meeting & decision log template
    └── rtm-template.md                # Requirements Traceability Matrix template
```

---

## Quick Start (Run the Application)

Requirements: **Node.js 18+** (zero external dependencies).

```bash
node server.js
```

Then open **http://localhost:3030** in your browser.

To run the automated API & simulation smoke test:

```bash
node tests/smoke.test.js
```

---

## Versioning

Current version: **`v1.1.0`** — Added shared schemas, modular orchestrator/persona prompts, pluggable Live Meet TTS voice adapter, Jira Kanban board, BPMN/UML flow viewer, UAT/RACI tabs, and 80% rubric progress tracking. See [`CHANGELOG.md`](./CHANGELOG.md).
