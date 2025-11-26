# Runbook — Future Creator

## Purpose
This runbook captures the minimum local workflows required to keep the Future Creator stack healthy during development. Treat it as the single source of truth for day-to-day operations until a fuller ops guide ships.

> **Schema & contracts:** Always review `docs/schema.md` and `docs/api_contracts.md` before touching backend models, API routes, or frontend stores. Those files are now the authoritative reference for ResumeSchema + AI payloads.

## Getting Started
1. Install JS deps and bring up shared services:
   ```bash
   pnpm install
   docker compose -f infra/docker-compose.yml up -d postgres redis minio
   ```
2. Launch the dev stack:
   - Preferred: `./scripts/dev.sh` (uses tmuxp when available and falls back to `scripts/dev_simple.sh`).
   - Manual: run the following in separate terminals after step 1:
     ```bash
     uvicorn apps.api.main:app --reload --host 0.0.0.0 --port 8000
     pnpm --filter web dev
     ```
3. Optional containerized API: `docker compose -f infra/docker-compose.yml --profile api up -d api`

You now have:
- API at http://localhost:8000
- Web at http://localhost:3000
- MinIO console at http://localhost:9001 (default creds `minioadmin` / `minioadmin`)

### Database & Storage
We currently start with an empty Postgres/MinIO instance. Import data through the UI/API (`/api/import/manual` or file upload). No separate seed script is required yet; capture any future seeds in `scripts/seed.py` and update this guide.

### Dev Ergonomics
Use `.tmuxp/dev6.yaml` via `./scripts/dev.sh` to spawn the six-pane layout (web, API, worker placeholder, DB logs, tests, scratch shell). Without tmuxp installed, the script falls back to `scripts/dev_simple.sh`, which runs uvicorn + web dev servers in-process.

## Verification & CI Parity
Before opening a PR, run the same checks CI uses:
```bash
pnpm --filter web lint
pnpm --filter web typecheck
pnpm --filter web build
ruff check apps tests scripts
mypy apps/api
pytest
pytest tests/test_ai_routes.py tests/test_ai_types.py tests/test_system_endpoints.py tests/smoke_flow.py
```
These commands ensure frontend lint/build, backend style/type safety, and the full Python test suite (including smoke flow coverage) all pass locally.

### AI Endpoint Tips
- Running `pytest` for the files above will monkeypatch the AI helpers (`scorer`, `rewriter`, `planner`, `linkedin`) so no OpenAI calls are made.
- When exercising the API manually, export a real `OPENAI_API_KEY` before launching `uvicorn`. Without it, `/api/resume/*`, `/api/advice/plan`, and `/api/linkedin/format` return `503`.
- To mock OpenAI responses during manual testing, mirror the approach in `tests/test_ai_routes.py` by starting a `python` shell and temporarily patching `apps.api.services.ai.*` functions before making requests (e.g., via `scripts/dev_simple.sh`).

## Troubleshooting
- Containers not starting → run `docker compose ps` and inspect logs with `docker compose logs <service>`.
- API health check fails → ensure `.env.local` credentials exist and run `uvicorn apps.api.main:app --reload` manually.
- Frontend build warnings → run `pnpm lint` to confirm it is only lint noise before ignoring.

## Escalation
Escalate production-impacting incidents to the solo founder on-call. Document the issue in `/docs/runbook.md` once resolved.
