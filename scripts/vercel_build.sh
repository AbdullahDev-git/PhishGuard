#!/usr/bin/env bash
# Vercel build command (referenced by vercel.json). Runs on Vercel's Linux
# build image where `python` is the project Python (3.14 per .python-version).
#
# Steps: Python deps -> React production build -> model artifacts from the
# GitHub Release (models are git-ignored, so the build must fetch them).
set -euo pipefail

# Pick a Python interpreter: build image first, then (for local dry-runs
# on a dev machine) the backend virtualenv.
if command -v python >/dev/null 2>&1; then
  PY=python
elif command -v python3 >/dev/null 2>&1; then
  PY=python3
else
  REPO="$(cd "$(dirname "$0")/.." && pwd)"
  export PATH="$REPO/backend/venv/Scripts:$PATH"
  PY=python
fi

echo "=== [1/3] Python dependencies ($($PY --version 2>&1)) ==="
"$PY" -m pip install -q -r backend/requirements.txt

echo "=== [2/3] Frontend build (Vite -> frontend/dist) ==="
(cd frontend && npm ci && npm run build)

echo "=== [3/3] Model artifacts (from GitHub Release model-v1) ==="
"$PY" scripts/fetch_models.py

echo "Build complete."
