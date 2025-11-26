# Changelog — Future Creator

## 2024-05-23
- Agent: Agent A
- Summary of changes: Locked the canonical contracts for inline rewrites, enriched 30/60/90 planner tasks, and the bilingual LinkedIn/profile optimizer across docs, Pydantic models, and shared TS types.
- Impact on other agents: Backend + frontend work on rewrite/planner/profile endpoints must conform to the new shapes in `docs/schema.md`/`docs/api_contracts.md`; AI implementers should honor the EN + VI output requirements baked into the LinkedIn profile schema.

## 2024-05-26
- Agent: Agent C
- Summary of changes: Refined the landing hero stats into interactive feature pillars and introduced a global light/dark theme toggle with persistent preference.
- Impact on other agents: No API impact; when adding new sections make sure to include `dark:` variants so they honor the shared theme provider.

## 2024-05-27
- Agent: Agent C
- Summary of changes: Rebuilt the theme toggle without the broken provider so light ↔ dark switches update the `<html>` class reliably, and confirmed hero/feature cards react to both palettes.
- Impact on other agents: When adding UI pieces, include `dark:` variants so they inherit the active mode controlled by the toggle.

## 2024-05-28
- Agent: Agent C
- Summary of changes: Polished the light/dark palettes—layout background, hero gradient, feature cards, and Import/Improve/Export surfaces now use vivid light surfaces and deep dark surfaces so each theme is visually distinct. ThemeToggle hydrates deterministically (server renders light, client reads stored preference, and the `<html>` class updates inside a single effect) so there are no hydration mismatches and light mode visibly returns. Added theme-aware styling to Import/Improve/Export forms and TemplatePicker controls so light mode is genuinely bright and dark mode stays high contrast. Wrapped each workflow page in a white (light mode) / charcoal (dark mode) raised panel so there are no leftover dark content strips when light theme is active.
- Impact on other agents: Base `Card` styling already handles both themes; reuse it to keep new sections aligned with the palette, and rely on the ThemeToggle state machine for future theme-aware components.

## 2024-05-25
- Agent: Agent C
- Summary of changes: Upgraded the landing shell and hero to a premium SaaS presentation, added refreshed step timeline, benefit grid, and Vietnam-focused social proof while polishing the navbar/footer interactions.
- Impact on other agents: No API changes—frontend contributors can extend the new sections by adding cards, and marketing copy now lives in `apps/web/app/page.tsx` for easy tweaks. Privacy page now reads from `docs/privacy.md` with a graceful fallback if the document is missing.

## 2024-05-24
- Agent: Agent C
- Summary of changes: Unified the resume store + schema across the web app and delivered a functional Import → Improve → Export experience (file uploads, section editors, AI scoring, template preview/export) plus refreshed layout/homepage.
- Impact on other agents: Frontend/UI work can now rely on a single store; backend/API changes should maintain the documented response shapes to keep uploads, scoring, and export UIs healthy.

## 2025-11-14
- Agent: Agent F
- Summary of changes: Documented a reliable local startup flow, added tmuxp fallback scripts, expanded docker-compose with an optional API service, strengthened CI (full pytest, ruff, mypy, Next.js build), and introduced end-to-end smoke coverage for import → score → export.
- Impact on other agents: Backend/Frontend engineers should follow the updated runbook + scripts, expect CI to enforce the broader checks, and leverage the new smoke test when touching import/export flows.

## 2025-11-15
- Agent: Agent F
- Summary of changes: Extended the AI route/unit/system smoke tests to cover rewrite, planner, and bilingual LinkedIn formatter flows, updated CI to run those suites explicitly, and documented the mocking strategy in the runbook.
- Impact on other agents: Agents implementing rewrite/planner/profile endpoints must keep the new tests green; follow the runbook’s AI testing notes when working without a live OpenAI key.

## 2025-11-15
- Agent: Agent B
- Summary of changes: Rewired the FastAPI surface to mount health/import/AI/export/billing routers, refreshed the AI/PDF template models, added deterministic scoring/plan services, stubbed the export flow with signed-URL responses, and replaced the in-memory import log with a SQLite-backed persistence stub.
- Impact on other agents: Frontend + Agent E/F can rely on the documented response shapes (`missingKeywords`, template metadata, export URLs), while future AI/persistence work should extend the new Pydantic models and DB scaffolding instead of rolling bespoke schemas.

## 2025-11-16
- Agent: Agent B
- Summary of changes: Added the `/api/resume/rewrite` endpoint, upgraded `/api/advice/plan` to the canonical PlanTask schema (IDs, focus areas, links), reworked the LinkedIn formatter into `/api/linkedin/format`, and aligned scorer/planner/rewrite services with the shared AI helpers + error contracts.
- Impact on other agents: Agent C can call the new rewrite + LinkedIn profile APIs without schema drift, while Agent D can plug in richer prompts inside `apps/api/services/ai/` without changing routers.

## 2025-11-15
- Agent: Agent E
- Summary of changes: Completed the end-to-end import + export pipeline—LinkedIn/PDF parsers now normalize into the canonical ResumeSchema (manual payloads included), template metadata lives in `templates/registry.json`, a shared React-PDF Clean template renders via a Node helper, and `/api/export/pdf` now streams real PDFs backed by temporary storage.
- Impact on other agents: Frontend can rely on `/api/import/*` returning `importJobId` + normalized resumes and should fetch templates from `/api/templates`; DevOps should ensure `pnpm` + Node are available so the renderer build step (`pnpm exec tsc -p packages/ui/tsconfig.json`) succeeds in CI.
