# Runbook — Future Creator

## Purpose
This runbook captures the minimum local workflows required to keep the Future Creator stack healthy during development. Treat it as the single source of truth for day-to-day operations until a fuller ops guide ships.

## Dev Startup
```bash
docker compose -f infra/docker-compose.yml up -d postgres redis minio
pnpm install
pnpm dev
```

## Service Endpoints
- API: http://localhost:8000 (FastAPI, served by `uvicorn apps.api.main:app --reload --port 8000`)
- Web: http://localhost:3000 (Next.js, `pnpm --filter web dev`)
- MinIO console: http://localhost:9001 (user/pass configured via env)

## tmux Layout (6 panes)
Use `.tmuxp/dev6.yaml` via `tmuxp load .tmuxp/dev6.yaml` to attach a ready-to-work session with:
1. Web dev server
2. API server
3. Worker queue
4. Database/Redis logs
5. Tests (watch mode)
6. Agents sandbox (manual API calls)

## Seed & Test
```bash
python scripts/seed.py
pytest -q
```

## Troubleshooting
- Containers not starting → run `docker compose ps` and inspect logs with `docker compose logs <service>`.
- API health check fails → ensure `.env.local` credentials exist and run `uvicorn apps.api.main:app --reload` manually.
- Frontend build warnings → run `pnpm lint` to confirm it is only lint noise before ignoring.

## Escalation
Escalate production-impacting incidents to the solo founder on-call. Document the issue in `/docs/runbook.md` once resolved.
