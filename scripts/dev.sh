#!/usr/bin/env bash
set -euo pipefail

if ! command -v tmuxp >/dev/null 2>&1; then
  echo "tmuxp is not installed. Please install it or run services manually." >&2
  exit 1
fi

tmuxp load .tmuxp/dev6.yaml
