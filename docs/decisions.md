# Future Creator — Architecture & Product Decisions

This log captures non-trivial decisions. Each entry should explain the context, the choice we made, and the downstream consequences so other agents can evaluate trade-offs quickly.

---

## Decision #1: Canonical ResumeSchema & API contracts

- **Context:** Schema definitions were drifting between backend Pydantic models, frontend TS types, and the docs. API endpoints lacked a single frozen reference, making collaboration unreliable.
- **Decision:** Align `packages/types/resume.ts`, `apps/api/models`, and the new `/docs/schema.md` + `/docs/api_contracts.md` as the shared source of truth. ResumeSchema now standardizes basics/experience/projects/education/skills + locale, and AI payloads (score + planner) have typed suggestions/rubrics. API contracts document every REST surface (import, score, plan, templates, export, billing stub, health) with request/response shapes and error envelopes.
- **Consequences:** Backend and frontend work must keep these docs updated; any schema or contract change requires an explicit new decision entry. Tests in `tests/test_schema.py`/`tests/test_ai_routes.py` enforce compliance, and Agents B–F can now implement features without guessing field names.

## Decision #2: LLM-guarded scoring & planner prompts

- **Context:** `/api/resume/score` and `/api/advice/plan` previously returned placeholders, leaving the Improve step blocked and frontend contracts ambiguous. We needed rubric-aware prompts, PII redaction, and typed responses before wiring the UI.
- **Decision:** Introduced structured models (`ResumeScoreRequest/Response`, `PlanTask`, `Link`, typed `Suggestion`) plus prompt helpers that redact basics, describe the rubric (impact/clarity/keywords/quantification/format), and require JSON-only outputs. When no LLM is reachable, deterministic heuristics keep the UI responsive.
- **Consequences:** Routers now validate responses through Pydantic, and new tests (`tests/test_ai_routes.py`) protect the JSON envelopes. Future schema tweaks must update the prompt schema hints and the shared TS types; Agents C/E can rely on `deliverable` + `estimateHours` metadata for plan rendering.

## Decision #3: AI rubric + planner structure

- **Context:** To unblock the Improve step we needed real prompts, PII redaction, and deterministic JSON for both scoring and planning. Agents B/C rely on consistent fields (rubric scores, suggestions, plan tasks with deliverables) to render UI and export flows.
- **Decision:** Added prompt helpers (`generate_resume_score`, `generate_plan`) that instruct the LLM to return contract-compliant JSON only. Rubric covers the five core criteria (impact, clarity, keywords, quantification, format) and suggestions are scoped to `summary|experience|projects|skills|education|formatting|overall`. Planner tasks now always include `title`, `description`, `deliverable`, and optional `estimateHours`, plus curated resource links.
- **Consequences:** Routers surface malformed LLM payloads as 502 errors, while runtime failures fall back to deterministic heuristics. Tests mock the LLM layer so CI remains offline-friendly. Any schema change (e.g., adding `focusArea`) must touch `apps/api/models/ai.py`, `packages/types/resume.ts`, prompt hints, and this decision log.

## Decision #4: Rewrite + LinkedIn prompt strategy

- **Context:** The Improve tab needs contract-safe AI for rewriting sections, generating 30/60/90 plans, and building bilingual LinkedIn snippets. Previous stubs blocked Agents C/E from wiring UI.
- **Decision:** Added dedicated helpers (`rewrite_section`, `generate_plan`, `format_profile`) that redact PII, describe allowed fields, and force OpenAI JSON mode. Rewrite returns 2–3 alternatives with rationale, planner tasks carry `focusArea` + curated links, and the LinkedIn helper emits EN/VN headline/about/experience/skills in a single call. LinkedIn failure path retries once then surfaces `LLMUnavailableError`; rewrite/planner fall back to deterministic heuristics so QA can exercise flows offline.
- **Consequences:** Routers can trust structured outputs, while Agent B only needs to call helpers. Any schema change (e.g., new plan focus areas or LinkedIn sections) requires updating `apps/api/models/ai.py`, the prompt schema hints, and this log. Tests (`tests/test_ai_helpers.py`, `tests/test_ai_routes.py`) mock completions to keep CI network-free.

## Decision #4: Inline rewrite, detailed planner, and bilingual LinkedIn contracts

- **Context:** Inline rewrite suggestions, richer 30/60/90 planning, and the LinkedIn/profile optimizer all require strict contracts before Agents B–F can implement endpoints or UI. Without settled field names we risked duplicated work across Python models, TypeScript types, and docs—especially with EN + VI outputs.
- **Decision:** Locked the rewrite payloads to explicit section literals plus labeled alternatives so the editor can render buttons like “More concise.” Planner tasks now carry `id`, `deliverable`, and optional `estimateHours`, `focusArea`, and supporting `links`, while keeping `plan30/60/90` as separate arrays so the UI can draw columns per time horizon. The LinkedIn profile schema returns both English and Vietnamese headline/about/experience/skills in one response, making bilingual support first-class and avoiding duplicate LLM calls.
- **Consequences:** All AI endpoints now share the same aliasing rules (snake_case internally, camelCase on the wire) and error envelopes. Any future additions—new rewrite sections, planner fields, or locale variants—must update `apps/api/models/ai.py`, `packages/types/resume.ts`, `/docs/schema.md`, `/docs/api_contracts.md`, and this log before implementation.
