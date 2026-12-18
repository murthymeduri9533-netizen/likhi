# Changelog

All notable changes to **LIKHI** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.16.0] - 2026-12-18
### Added
- **Real Gmail API Integration (`src/lib/gmailVault.ts`, `src/app/api/integrations/gmail/*`):** Added server-side in-memory OAuth token vault and HTTPS Gmail REST API routes (`status`, `auth`, `callback`, `connect`, `messages`, `send`) to sync and send real Gmail messages securely without exposing tokens in logs or client storage.
- **Faithful Gmail Client (`src/components/GmailApp.tsx`):** Built a Gmail-style UI inside the Virtual PC with Search, Compose modal, Inbox/Starred/Sent folders, star toggles, reading pane with inline Reply, and one-click Real Gmail connection.
### Fixed
- **Window Dragging & Layout (`src/components/WorkspaceShell.tsx`):** Switched window dragging to `useDragControls()` bound exclusively to the title bar so text selection, inputs, buttons, and scrollbars inside app windows work smoothly.

## [3.15.0] - 2026-12-18
### Added
- **IT Laptop & Corporate SSO Provisioning (`src/components/VdiProvisioningScreen.tsx`, `src/app/api/sessions/[id]/vdi-setup/route.ts`):** Assigns a simulated Corporate Windows 11 VDI (`LIKHI-WIN11-VDI-*`), corporate email, one-time temporary password, and provisioned application list (Gmail, MS Teams/Live Meet, Slack, Jira, Confluence, Draw.io, Governance Sheets, Dev/API Sandbox). Users verify the temporary password and set their permanent corporate SSO password before booting the desktop.
### Changed
- **Virtual Windows PC Desktop (`src/components/WorkspaceShell.tsx`):** Replaced the 3-column dashboard with a full-viewport Windows 11-style Virtual Desktop featuring desktop shortcut icons, draggable/minimizable/maximizable multi-app windows (Corporate Gmail, Live Meet with participant tiles & TTS, Slack, Jira Kanban Board, Confluence Use Cases & MoMs, Draw.io BPMN, Governance Sheets, Code Lab, and Mentor/80% Gate), Start Menu, and Windows Taskbar.

## [3.14.0] - 2026-12-17
### Added
- **Online Role-Based Skill Suggestions (`src/app/api/skills/suggest/route.ts`):** Pulls live role-specific skill suggestions from the public ESCO skills API based on selected Role Focus (`BA`, `PM`, `BOTH`), Domain, and search filter, with graceful offline fallback.
- **Custom Skill Input & Dynamic Project Assignment (`src/components/OnboardingFlow.tsx`, `src/lib/scenarios.ts`, `src/lib/simulationEngine.ts`, `src/components/KtWelcomeScreen.tsx`):** Users can pick from live online suggestions and/or enter custom skills; the assigned client scenario, KT brief, and milestone objectives are dynamically tailored to those exact skills.

## [3.13.0] - 2026-12-17
### Changed
- Replaced the post-login multi-select skill checklist with a clean 1-step **Project Alignment Setup** (Domain, Experience Level, Role Focus, and 1 single Focus Area).
- Added a dedicated **Guided Company & KT Welcome Screen** (`src/components/KtWelcomeScreen.tsx`) between setup and entering the live workspace.

## [3.12.0] - 2026-12-17
### Changed
- Updated both `LikhiCoinLogo` discs (`rollFrom="left"` and `rollFrom="right"`) to physically roll out from behind the center login card (`zIndex: 2` over `zIndex: 1`).

## [3.11.0] - 2026-12-17
### Removed
- Permanently removed `pip-login/`, `src/components/pip/`, `src/app/pip-login/`, Geist font files, and all Pip Login links.

## [3.10.0] - 2026-12-17
### Added
- Integrated **Pip Login** directly into the Next.js App Router at `/pip-login` (`src/components/pip/*`, `src/app/pip-login/page.tsx`) with Geist / Geist Mono fonts in `public/fonts/`, so it builds and runs natively alongside LIKHI without Vite/Rolldown AppLocker blocks.
- Added direct **Try Pip Robot Login** link on `/` and `/screens`.

## [3.9.0] - 2026-12-17
### Added
- Added `pip-login/` — exact Vite + React 19 + TypeScript port of **Pip Login** (1080x1080 stage, 14-second loop, 19x14 LED-matrix robot face, live interactive mode, and Geist / Geist Mono fonts).

## [3.8.1] - 2026-12-17
### Changed
- Applied exact neumorphic recessed styling (`border-radius: 112px`, `background: #e0e0e0`, `box-shadow: inset 22px 22px 44px #868686, inset -22px -22px 44px #ffffff`) to `LikhiCoinLogo`.

## [3.8.0] - 2026-12-17
### Changed
- Positioned two `LikhiCoinLogo` (`size="xl"`) discs symmetrically on the **left** (`variant="emblem"`) and **right** (`variant="wordmark"`) sides of the Login / Sign Up card instead of stacking above the form.

## [3.7.0] - 2026-12-17
### Added
- Created `src/components/LikhiCoinLogo.tsx` — a 3D recessed white circular disc with raised outer rim, inner depth shadow, equal-size side-by-side `likhi-emblem.png` + `likhi-wordmark.png`, and Framer Motion 3D roll-from-back (`rotateY: 180 -> 0`) + hover roll animation.

## [3.6.0] - 2026-12-17
### Changed
- Placed both `likhi-emblem.png` and `likhi-wordmark.png` side by side at equal height inside a left-aligned, white, round glassmorphic container with layered depth shadow in both Login and Workspace views.

## [3.5.0] - 2026-12-17
### Changed
- Removed **Continue with Apple** and **Phone / Email OTP** login tabs; kept Email + Password (with Google OAuth).
- Placed `public/likhi-emblem.png` and the uploaded `public/likhi-wordmark.png` (inside a `#0D1127` pill) side by side in both Login and Workspace views, removing the extra text label.

## [3.4.0] - 2026-12-17
### Added
- Self-hosted the authentic **Sinistre** typeface (`public/fonts/Sinistre-Regular.woff2`, `public/fonts/Sinistre-Bold.woff2`) via `@font-face` in `src/app/globals.css` so the `LIKHI` company name renders in the exact Sinistre display style.

## [3.3.0] - 2026-12-17
### Added
- **Unified Entry Auth (`OnboardingFlow.tsx`):** Phone/Email OTP (with 6-digit split inputs, clipboard paste, 30s countdown, Edit Email/Phone, HTTP 429 rate-limit handling), Email+Password, and Social Login (`Google` / `Apple` with HTTP 409 conflict linking), plus Progressive Onboarding (`Full Name`).
- **Backend Auth Routes & Silent Refresh:** `/api/auth/otp/send`, `/api/auth/otp/verify`, `/api/auth/oauth/[provider]`, `/api/auth/refresh`, `src/lib/authClient.ts` (`401` silent refresh + `returnUrl`), and `docs/AUTH_API_CONTRACT.md`.
- **Account Settings Security Tab (`src/app/account-settings/page.tsx`):** Link/unlink Google/Apple, OTP contact update, and account deletion.
- **Logo Typography:** `Sinistre` / `Cinzel` editorial serif styling for the `LIKHI` company name below `public/likhi-emblem.png`.

## [3.2.0] - 2026-12-17
### Changed
- Configured **Open Sans** (`next/font/google`) as the primary typography across `src/app/layout.tsx`, `src/app/globals.css`, and `panda.config.ts`.

## [3.1.0] - 2026-12-17
### Changed
- Removed `LikhiWordmark` across all screens and unified branding to the single LIKHI emblem logo (`public/likhi-emblem.png` and `src/app/icon.png`).

## [3.0.0] - 2026-12-17
### Added
- Built 27 complete App Router UI screens + `/screens` directory using reusable `ScreenShell`, `AuthTemplates`, and `WizardTemplates`:
  - Auth & Verification (14): Login v1/v2/AppBar, Register v1/v2/Multi-Steps, Forgot Password v1/v2, Reset Password v1/v2, Verify Email v1/v2, Two Steps Auth v1/v2.
  - User & Info (5): User Profile, Account Settings, Pricing, FAQ, Help Center.
  - Wizards & Dialogs (4): Checkout Wizard, Property Listing Wizard, Create Deal Wizard, Dialog Examples.
  - Status & Errors (4): Coming Soon, Under Maintenance, Error 404, Error 401.

## [2.10.0] - 2026-12-17
### Changed
- Removed `public/likhi-wordmark.png` and replaced it with a crisp vector `LikhiWordmark` component (`src/components/LikhiWordmark.tsx`) matching the exact geometric off-white `LIKHI` + gold `K` stroke + tagline style across Login and Workspace views.

## [2.9.0] - 2026-12-17
### Changed
- Updated both Login/Signup and Workspace Sidebar to use the new transparent LIKHI emblem (`public/likhi-emblem.png` + `src/app/icon.png`) and LIKHI wordmark (`public/likhi-wordmark.png` in `#0D1127` pill).

## [2.8.0] - 2026-12-17
### Changed
- Replaced login logo with the high-contrast dark-background `LIKHI` logo (`public/likhi-logo.jpg` & `src/app/icon.jpg`) inside a rounded `#0D1127` frame, and removed the duplicate `LIKHI` text label below it.

## [2.7.0] - 2026-12-17
### Changed
- Redesigned Login / Sign Up card with frosted pill inputs, right-aligned field icons, `Remember me`, centered **LIKHI** logo + big bold **LIKHI** title (removed `IT DELIVERY SIMULATOR` from login UI).
- Added `public/likhi-logo.png` and `src/app/icon.png` so the LIKHI logo appears in the browser tab/URL bar.

## [2.6.0] - 2026-12-17
### Changed
- Switched theme to light/white background (`#FDFCFB` canvas, `#F3F5FA` elevated surfaces, `#D6DFED` borders) paired with `#0F2052` / `#234176` primary actions and `#0D1127` crisp ink.

## [2.5.0] - 2026-12-17
### Changed
- Redesigned auth flow into a clean **New User ("Create an account")** -> **6-digit "Check your email"** verification step -> **Profile Setup**, and **Existing User ("Welcome back")** login screen.

## [2.4.0] - 2026-12-17
### Changed
- Applied Dopely 549 palette (`#0D1127` canvas, `#0F2052` surface, `#234176` borders/CTAs, `#FDFCFB` primary ink/highlights).
- Enhanced Login / Sign Up split-pane screen with staggered Framer Motion feature cards, password show/hide toggle, and live animated password rules checklist.

### Added
- `src/lib/passwordRules.ts` enforcing 8+ chars, uppercase, lowercase, number, and special character on both client and `/api/auth/signup`.

## [2.3.0] - 2026-12-17
### Changed
- Redesigned all screens, Panda CSS tokens, scrollbars, and component accents to the new palette: `#1A1A2E` canvas, `#16213E` surfaces, `#0F3460` structural borders, `#E94560` primary CTAs/active accents, and `#F9F9F9` primary ink.

## [2.2.0] - 2026-12-17
### Added
- **Backend Authentication & Session Cookies (`src/lib/authStore.ts`, `/api/auth/signup`, `/api/auth/login`, `/api/auth/me`, `/api/auth/logout`):** `scrypt` password hashing, `httpOnly` HMAC-signed session cookies, and persisted user-to-session routing.
- **Split-Pane Sign In / Sign Up (`OnboardingFlow.tsx`):** `Framer Motion` `layoutId` tab transitions, `autocomplete` attributes, post-signup routing to Profile & Domain setup, and post-login routing straight to the active workspace when onboarding is complete.

## [2.1.0] - 2026-12-17
### Added
- **Token Consumption Tracking (`src/lib/tokenTracker.ts`):** Tracks input/output/total tokens and estimated cost per persona, channel, milestone, and session with configurable soft/hard caps.
- **BYO-AI & Local Laptop AI Connector (`src/lib/aiConnector.ts`, `/api/ai/config`, `/api/ai/health`):** Supports encrypted in-memory BYO-AI keys (HTTPS-only) and opt-in loopback (`127.0.0.1` / `localhost`) local AI health checks with graceful fallback.
- **Zero-Compromise Security (`src/lib/security.ts`):** AES-256-GCM ephemeral secret encryption, secret redaction, SSRF/port hardening, and one-click secret revocation.
- **Code-Practice Simulator & Future AWS VM Hook (`src/lib/codeSimulator.ts`, `src/lib/vmProvisioner.ts`):** Interactive contract & traceability simulator in Workbench `Code Lab` plus planned AWS VM extensibility hook.

## [2.0.0] - 2026-12-17
### Changed
- Migrated full-stack application to **Next.js App Router + TypeScript + Panda CSS** (no Tailwind CSS), **Framer Motion**, **Zustand**, and **TanStack Query**.
- Applied deep-navy design token palette (`#001F3F`, `#003366`, `#005B96`, `#007BFF`, `#AEEEEE`) with collapsible sidebar and `1px` hairline structural framing.

### Added
- 3-step onboarding flow: **Login** -> **User Profile & Multi-Select Skills** -> **Domain & Role Auto-Alignment**.
- Dedicated **Onboarding, Project Alignment & KT Hub** (`#kt-hub`).
- TypeScript `ttsAdapter.ts` with active speaker indicator in `#live-meet`.

## [1.1.0] - 2026-12-17
### Added
- Shared schemas in `src/schemas.js` (Artifact Version Control & Milestone Rubric).
- Separate prompt modules in `src/prompts/orchestrator.js` and `src/prompts/personas.js`.
- Pluggable TTS voice adapter (`public/ttsAdapter.js`) for Live Meet persona playback.
- Multi-select target skills, Interview-Focused sub-toggle (`Fresher` / `3+ Years`), Jira-style Kanban board, BPMN/UML flow viewer, UAT & RACI tabs, version history tracking, and 80% checkpoint progress bar.

## [1.0.0] - 2026-12-17
### Added
- Full-stack Node.js web application (`server.js`, `src/scenarios.js`, `src/simulationEngine.js`) with zero external dependencies.
- Interactive 3-column multi-channel workspace UI (`public/index.html`, `public/styles.css`, `public/app.js`) featuring:
  - Strict 4-gate onboarding (no tool selection prompt).
  - Multi-channel team communication (`#live-meet`, `#proj-delivery`, `Email Inbox`, `MoM & Decisions`, `Steering Committee`, `Mentor Coaching`, `Interview Panel`).
  - Versioned Artifact Workbench (Use Cases, User Stories, RAID Log, MoMs, RTM, Change Requests).
  - 80% milestone checkpoint evaluator and mentor coaching loop.
- Automated smoke test suite (`tests/smoke.test.js`).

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
