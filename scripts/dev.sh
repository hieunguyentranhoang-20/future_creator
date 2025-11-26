#!/usr/bin/env bash
set -euo pipefail

if command -v tmuxp >/dev/null 2>&1; then
  tmuxp load .tmuxp/dev6.yaml
else
  echo "tmuxp not found; falling back to scripts/dev_simple.sh" >&2
  exec "$(dirname "$0")/dev_simple.sh"
fi
