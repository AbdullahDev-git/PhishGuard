"""SQLite connection management for PhishGuard prediction history."""

import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

import config
from database.models import DDL_STATEMENTS


def _connect() -> sqlite3.Connection:
    config.DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(config.DATABASE_PATH), timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    conn.execute("PRAGMA synchronous=NORMAL")
    return conn


@contextmanager
def get_connection() -> Iterator[sqlite3.Connection]:
    """Short-lived connection per operation (thread-safe by construction)."""
    conn = _connect()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> Path:
    """Create tables/indexes if they do not exist. Safe to call repeatedly."""
    with get_connection() as conn:
        for statement in DDL_STATEMENTS:
            conn.execute(statement)
    return config.DATABASE_PATH


def database_available() -> bool:
    try:
        with get_connection() as conn:
            conn.execute("SELECT 1").fetchone()
        return True
    except sqlite3.Error:
        return False
