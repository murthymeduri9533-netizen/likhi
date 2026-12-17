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

## Quick Start

1. Load [`PROMPT.md`](./PROMPT.md) as the system/orchestrator prompt in your AI assistant or agent runtime.
2. Start a session — LIKHI will introduce itself and ask for the **4 required onboarding choices**:
   - **Domain** (e.g., Banking, Healthcare, Retail, Telecom)
   - **Primary Role Focus** (`BA`, `PM`, or `Both BA + PM`)
   - **Target Skill Set**
   - **Experience Level** (`Fresher / Beginner`, `Intermediate`, `Advanced`, `3+ Years Experienced`, or `Interview-Focused`)
3. Complete the kick-off meeting, produce deliverables using the templates in [`templates/`](./templates/), and pass each milestone checkpoint at **≥ 80%**.

---

## Versioning

Current version: **`v0.3.0`** — Added Documentation, Controls, Version Control & Traceability lifecycle rules, plus MoM and RTM templates. See [`CHANGELOG.md`](./CHANGELOG.md).
