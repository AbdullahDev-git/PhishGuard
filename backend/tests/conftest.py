"""
Pytest configuration for the PhishGuard backend.

- Uses an isolated temporary SQLite database (never the real one).
- Session-scoped TestClient so models are loaded only once.
- Autouse fixture clears history before every test for deterministic
  statistics/history assertions.
"""

import os
import pathlib
import sys
import tempfile

# MUST be set before config.py (imported via main) is loaded
_TMP_DIR = tempfile.mkdtemp(prefix="phishguard_tests_")
os.environ["PHISHGUARD_DB_PATH"] = os.path.join(_TMP_DIR, "test_phishguard.db")

# Ensure backend/ is importable regardless of how pytest is invoked
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402


@pytest.fixture(scope="session")
def client():
    """Shared TestClient (runs app lifespan: DB init + model load)."""
    import main

    with TestClient(main.app) as c:
        yield c


@pytest.fixture(autouse=True)
def clean_history(client):
    """Start every test with an empty prediction history.

    Depends on `client` so the app lifespan (DB init) runs first.
    """
    from services import history_service

    history_service.clear_all()
    yield
    history_service.clear_all()
