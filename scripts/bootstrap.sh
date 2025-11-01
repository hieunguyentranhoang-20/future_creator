#!/usr/bin/env bash
set -euo pipefail

pnpm install

docker compose -f infra/docker-compose.yml up -d postgres redis minio

echo "Bootstrap complete. Review docs/runbook.md for next steps."
