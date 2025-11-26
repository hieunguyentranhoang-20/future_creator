#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "[dev_simple] Ensuring core services are running..."
docker compose -f infra/docker-compose.yml up -d postgres redis minio

start_uvicorn() {
  echo "[dev_simple] Starting FastAPI server on http://localhost:8000"
  uvicorn apps.api.main:app --reload --host 0.0.0.0 --port 8000
}

start_web() {
  echo "[dev_simple] Starting web dev server on http://localhost:3000"
  pnpm --filter web dev
}

cleanup() {
  echo "[dev_simple] Shutting down dev processes..."
  [[ -n "${API_PID:-}" ]] && kill "$API_PID" >/dev/null 2>&1 || true
  [[ -n "${WEB_PID:-}" ]] && kill "$WEB_PID" >/dev/null 2>&1 || true
}

trap cleanup EXIT

start_uvicorn &
API_PID=$!

start_web &
WEB_PID=$!

wait -n
