#!/usr/bin/env bash
# Render build command for the single-service PhishGuard deploy.
# Runs from the repository root: backend deps -> React build -> model artifacts.
set -euo pipefail

echo "=== [1/3] Python dependencies ==="
pip install -r backend/requirements.txt

echo "=== [2/3] Frontend build (Vite -> frontend/dist) ==="
(cd frontend && npm ci && npm run build)

echo "=== [3/3] Model artifacts (from GitHub Release models-v1) ==="
python scripts/fetch_models.py

echo "Build complete."
