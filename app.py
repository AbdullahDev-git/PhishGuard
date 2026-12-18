"""Vercel entrypoint — exposes the PhishGuard FastAPI app as one Vercel Function.

Vercel's Python runtime looks for a FastAPI instance named `app` in a root
entrypoint file (app.py, index.py, main.py, ...). The real application lives
in backend/ and uses flat imports (`import config`, `from api.routes import
...`), so backend/ is put on sys.path first and the app is re-exported.

Everything else (static frontend build, model artifacts, API routing) is
configured in vercel.json.
"""

import sys
from pathlib import Path

_BACKEND_DIR = Path(__file__).resolve().parent / "backend"
if str(_BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(_BACKEND_DIR))

from main import app  # noqa: E402  (backend/main.py — the real application)

__all__ = ["app"]
