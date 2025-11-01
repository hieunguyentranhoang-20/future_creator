# Future Creator

Future Creator is an AI-assisted resume and LinkedIn optimization platform. This repository is a monorepo housing the Next.js web client, FastAPI backend, shared packages, and local tooling.

## Prerequisites
- Node.js 18+
- pnpm 8+
- Python 3.11+
- Docker Desktop (for Postgres, Redis, MinIO)

## Getting Started
1. Install dependencies: `pnpm install`
2. Start infrastructure: `docker compose -f infra/docker-compose.yml up -d postgres redis minio`
3. Boot API: `uvicorn apps.api.main:app --reload --port 8000`
4. Boot Web: `pnpm --filter web dev`

Verify the API by hitting `http://localhost:8000/health` — it should return `{ "ok": true }`.

## Runbook
Operational steps, tmux layouts, and troubleshooting live in `docs/runbook.md`. Keep it updated as workflows evolve.

## Agents
- Launch the six-pane development workspace with `./scripts/dev.sh`
- Coordinate twelve-agent workstreams with `tmuxp load .tmuxp/agents12.yaml`
- Trigger placeholder agent logic via `python scripts/agent_runner.py <agent-number>`

## Documentation
Additional documentation lives under `docs/`, including privacy guidelines and placeholders for API contracts and schema definitions.
# future_creator
# future_creator
