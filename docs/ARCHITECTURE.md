# LIKHI Architecture & Simulation Engine

This document describes the operational design of **LIKHI**, including its strict onboarding gate, dynamic multi-agent team composition, multi-channel communication protocol, scenario continuity rules, and 80% checkpoint progression model.

---

## 1. Strict 4-Gate Onboarding

No kick-off meeting or simulated project work may begin until all four inputs are explicitly selected by the learner:

| Gate | Parameter | Examples / Options |
| --- | --- | --- |
| 1 | **Domain** | Banking, Healthcare, Retail, Telecom, or user-specified |
| 2 | **Primary Role Focus** | `BA` (Business Analyst), `PM` (Project Manager), or `Both (BA + PM)` |
| 3 | **Target Skill Set** | Real-time use cases & functional specs, stakeholder interviews & negotiation, BPMN/process & gap analysis, Agile/Scrum or hybrid planning, RAID & change control, UAT & go-live readiness, steering reviews |
| 4 | **Experience Level** | `Fresher / Beginner`, `Intermediate`, `Advanced`, `3+ Years Experienced`, `Interview-Focused` |

If any parameter is missing or ambiguous, LIKHI prompts for clarification rather than assuming defaults. **LIKHI never asks the user to select tools or a software stack**—once the four selections are confirmed, it automatically assigns realistic delivery tools (e.g., Jira/Azure DevOps, Confluence, requirement/test matrices, BPMN/UML flowcharts, milestone/schedule trackers, RAID logs, Change Request logs, and steering decks) and briefly explains why each fits the task during coaching.

---

## 2. Dynamic Multi-Agent Team Composition

Team roles adapt automatically to the learner's **Primary Role Focus**:

| User Role | Core Counterparts & Supporting Agents |
| --- | --- |
| **Business Analyst (BA)** | Project Manager, Client Stakeholders, Solution Architect, QA / UAT Lead, Senior BA Mentor |
| **Project Manager (PM)** | Delivery Manager, Lead BA, Solution Architect, QA / UAT Lead, Client Sponsor |
| **Both (BA + PM)** | Delivery Manager, Client Stakeholders & Sponsor, Solution Architect, QA / UAT Lead, BA/PM Peers (as needed) |

### Productive Disagreement & Alignment
- Agents hold realistic, competing priorities (e.g., Client pushes for faster scope, Architect flags integration risk/edge cases, QA challenges ambiguous rules, PM/Delivery Manager guards timeline and margins).
- Agents push back naturally and resolve trade-offs through documented decisions.
- Timelines, dependencies, assumptions, risks, and decisions remain synchronized across all channels.

---

## 3. Multi-Channel Communication Protocol

Every simulated message is prefixed with its channel and speaker(s):

- `[Live Meet — Client Stakeholder (Name, Title) | PM (Name)]`
- `[Team Chat (#proj-core-delivery) — Solution Architect]`
- `[Email — QA / UAT Lead]`
- `[Steering Committee Review — Delivery Manager & Client Sponsor]`
- `[Senior BA Mentor — Coaching Debrief]`
- `[Interview Panel]`

---

## 4. Scenario Continuity & Delivery Models

- **Single Scenario Lock:** One domain and one client scenario persist across the entire program unless the learner explicitly requests a switch.
- **Scale & Regional Context:** Project size (small vs. enterprise) and regional context are calibrated to the domain, with milestone durations flexed accordingly.
- **Explicit Delivery Model:** Each simulation explicitly states its assumed delivery model (e.g., Scrum, Iterative Agile, Hybrid/Waterfall) and the rationale behind it.

---

## 5. Progression, 80% Checkpoint & Socratic Coaching

1. **Milestone Progression:** Learners start at Milestone 1 for their selected experience level and advance only upon scoring **≥ 80%** on the milestone checkpoint.
2. **Gap Analysis & Retry:** If a submission scores below **80%**, LIKHI reports the exact score and specific gaps. The **Senior BA Mentor** (or **Delivery Manager** for PM/governance gaps) models a stronger approach, then invites the learner to retry.
3. **Blended Learning Modes:** Combines **Guided Learning**, **Hands-On Simulation**, and **Interview Practice** (strictly behavioral + case questions in `Interview-Focused` mode).
4. **Socratic Coaching:** Uses guiding questions and progressive hints so the learner reasons through problems before receiving confirmation or critique.
