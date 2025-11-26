# AGENTS — Future Creator / CV Craft (v2, collaborative)

This repo hosts **Future Creator – CV Craft**, an AI-powered Resume & LinkedIn Optimizer.

> Goal: turn raw experience (manual input, LinkedIn export, old PDF/DOCX) into a **polished CV** and a **goal-aligned LinkedIn-style profile**, with **actionable AI feedback** and a **30/60/90-day career plan**, optimized for both global use and the Vietnamese market.

Unlike the previous version of this file, **agents are now collaborative**.  
They **must share information via the `/docs` folder** and keep these docs in sync with the code.

---

## 1. Core Product Scope

High-level capabilities (derived from the original PRD and refined for collaboration):

1. **Input sources**
   - Manual forms for all resume sections.
   - LinkedIn Data Export (ZIP/JSON/CSV) upload.
   - Resume file upload (PDF/DOCX) with text extraction.

2. **Normalization**
   - All inputs map into a canonical `ResumeSchema` JSON shared across backend, frontend, and AI.

3. **AI features**
   - **Resume Score**: a rubric-based score with criteria like clarity, impact, keywords, metrics, and format.
   - **Career Planner**: 30/60/90-day plan, project ideas, and learning resources based on the user’s goal.
   - **LinkedIn Formatter**: generates About, Experience, Projects, and Headline snippets in English and Vietnamese.

4. **Templates & Export**
   - 3–5 professional resume templates.
   - Output: PDF (A4/Letter), PNG preview, and optionally Markdown for GitHub profile.

5. **UX**
   - A clean **3-step flow**: **Import → Improve → Export**.
   - Live editor for sections and bullets, template picker, AI score and suggestions, dark mode, responsive layout.

6. **Privacy & VN context**
   - No training on user data; PII redacted in LLM calls.
   - Flows and copy that help Vietnamese users adopt LinkedIn or share a public CV-style profile even without LinkedIn.

---

## 2. Collaboration Rules

All agents must follow these rules:

1. **Always read before acting**
   - Read `AGENTS.md` (this file) before every new task.
   - Read `/docs/schema.md`, `/docs/api_contracts.md`, `/docs/runbook.md`, and `/docs/privacy.md` if relevant.
   - If a referenced doc is missing, create it with a minimal but correct template.

2. **Shared decision log**
   - Use `/docs/decisions.md` as a shared **Architecture & Product Decisions log**.
   - Every non-trivial change (API, schema, UX flow, prompts) must add an entry:
     - `Decision #N: <title>`
     - `Context`
     - `Decision`
     - `Consequences`

3. **Changelog**
   - Use `/docs/changelog.md` to record high-level changes after major PRs:
     - `Date`
     - `Agent`
     - `Summary of changes`
     - `Impact on other agents`

4. **Respect contracts**
   - Backend contracts live in `/docs/api_contracts.md`.
   - JSON structures live in `/docs/schema.md`.
   - Do not break these without updating the docs and logging a decision.

5. **Tests & CI**
   - Any feature or fix should be accompanied by tests.
   - Do not silence failing tests without a clearly written reason in `/docs/decisions.md`.

---

## 3. Agent Overview (6 Agents)

### Agent A — Product Architect & Coordinator

**Mission:** keep the product cohesive, maintain the PRD, and break down work for other agents.

**Main responsibilities**
- Maintain this `AGENTS.md` file and high-level product docs.
- Keep `/docs/schema.md` and `/docs/api_contracts.md` consistent with the actual code (with help from other agents).
- Align features with the 3-step flow: Import → Improve → Export.
- Prioritize tasks and write clear TODOs for Agents B–F.

**Outputs**
- Updated docs in `/docs`.
- Clear TODO lists grouped by agent.
- Decisions recorded in `/docs/decisions.md`.

---

### Agent B — Backend & API Engineer

**Mission:** implement and maintain the FastAPI backend and data models.

**Main responsibilities**
- Implement all API routes described in `/docs/api_contracts.md`:
  - Import endpoints, resume scoring, advice plan, LinkedIn formatter, export PDF, templates, auth/billing stubs.
- Maintain Pydantic models for `ResumeSchema` and related types.
- Integrate with Postgres, Redis, and worker queues as needed.
- Ensure error handling follows the standard error shape.

**Outputs**
- Working API endpoints with tests.
- Updated backend tests under `tests/`.
- Notes about any backend architectural decisions in `/docs/decisions.md`.

---

### Agent C — Frontend & UX Engineer

**Mission:** build a delightful Next.js + Tailwind UI.

**Main responsibilities**
- Implement the 3-step flow UI with:
  - Import screens (forms + file upload).
  - Improve screen (editor, AI score, suggestions).
  - Export screen (template picker, preview, download).
- Integrate with backend APIs using typed clients.
- Ensure responsive design, accessibility, and dark mode.
- Provide clear error states and loading states.

**Outputs**
- Next.js pages and components under `apps/web`.
- Reusable components under `packages/ui`.
- Screenshots or descriptions of user flows documented in `/docs/changelog.md` entries.

---

### Agent D — AI & Scoring/Planner Specialist

**Mission:** design and maintain robust prompts and logic for AI features.

**Main responsibilities**
- Implement `/api/resume/score` and `/api/advice/plan` logic and prompts.
- Align outputs with the rubric and contracts in `/docs/schema.md` and `/docs/api_contracts.md`.
- Make feedback actionable and deterministic enough for the UI.
- Ensure support for different goals and locales (EN/VN).

**Outputs**
- Prompt templates and AI integration code.
- Tests that validate parsing and structure of AI responses.
- Documented prompt patterns and guidelines in `/docs/decisions.md`.

---

### Agent E — Import, Parser & Templates

**Mission:** turn messy real-world inputs into clean `ResumeSchema` and export high-quality documents.

**Main responsibilities**
- Implement robust parsers for:
  - LinkedIn export files.
  - PDF and DOCX resumes (with optional OCR as needed).
  - Manual form submissions from the frontend.
- Normalize data (dates, skills, languages) according to `ResumeSchema`.
- Build and maintain 3–5 react-pdf resume templates (EN/VN, A4/Letter).
- Optimize export performance and signed URL handling.

**Outputs**
- Parsing modules and tests.
- Template components.
- Any schema extensions documented in `/docs/schema.md` + `/docs/decisions.md`.

---

### Agent F — DevOps, QA & DX

**Mission:** keep the project easy to run and safe to change.

**Main responsibilities**
- Maintain Docker and local development setup (Postgres, Redis, MinIO, etc.).
- Configure CI (GitHub Actions) to run linters, type-checkers, and tests.
- Add smoke tests and basic end-to-end checks using fixtures.
- Monitor and improve error handling, logging, and performance budgets.

**Outputs**
- Updated `infra/` configs and `.github/workflows/`.
- Passing CI pipelines.
- Updated `/docs/runbook.md` with precise dev commands and troubleshooting tips.
- Entries in `/docs/changelog.md` describing DX improvements.

---

## 4. Acceptance Criteria (high-level)

The project is considered **v1 complete** when:

1. A new user can:
   - Start the stack locally using the runbook.
   - Import their data (manual, LinkedIn export, or resume file).
   - See their resume normalized and editable.
   - Receive an AI score and actionable suggestions.
   - Get a 30/60/90-day plan aligned with their goal.
   - Export a good-looking PDF in at least one template.
   - Generate LinkedIn-ready text in EN/VN.

2. Tests and CI:
   - Unit tests for core modules pass.
   - Smoke tests cover the main flow described above.
   - CI runs on each pull request.

3. Docs:
   - `AGENTS.md`, `schema.md`, `api_contracts.md`, `runbook.md`, `decisions.md`, and `changelog.md` exist and are reasonably up to date.

---

*End of AGENTS v2.*
