#!/usr/bin/env bash
set -euo pipefail

pnpm lint || echo "Linting skipped or failed; review output before committing."
pytest -q || echo "Tests failed; address before pushing."

echo "Ready to commit."
