"""
PhishGuard backend configuration.

All paths are resolved relative to this file so the backend works
regardless of the current working directory.

Environment variables can override selected settings (see .env.example).
"""

import os
import tempfile
from pathlib import Path


# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent

DATA_DIR = BASE_DIR / "data"
RAW_DATA_DIR = DATA_DIR / "raw"
PROCESSED_DATA_DIR = DATA_DIR / "processed"

MODELS_DIR = BASE_DIR / "models"
MODEL_METADATA_DIR = MODELS_DIR / "metadata"
REPORTS_DIR = BASE_DIR / "reports"

# Dataset files
RAW_EMAIL_CSV = RAW_DATA_DIR / "phishing_email_dataset.csv"
RAW_SMS_TXT = RAW_DATA_DIR / "SMSSpamCollection.txt"

CLEAN_EMAIL_CSV = PROCESSED_DATA_DIR / "clean_email.csv"
CLEAN_SMS_CSV = PROCESSED_DATA_DIR / "clean_sms.csv"

# Model artifacts (one joblib per modality, plus JSON metadata sidecar)
EMAIL_MODEL_PATH = MODELS_DIR / "email_model.joblib"
SMS_MODEL_PATH = MODELS_DIR / "sms_model.joblib"

# Built frontend (served by this API in single-service deployments, e.g. Render).
# Lives outside backend/ so the normal local split (uvicorn + vite dev) is unchanged.
DIST_DIR = BASE_DIR.parent / "frontend" / "dist"
EMAIL_METADATA_PATH = MODEL_METADATA_DIR / "email_metadata.json"
SMS_METADATA_PATH = MODEL_METADATA_DIR / "sms_metadata.json"

# Prediction history database.
# - Overridable via PHISHGUARD_DB_PATH (tests point it at a temp file).
# - On serverless hosts (Vercel sets VERCEL=1) the code directory is
#   read-only and ephemeral, so fall back to the writable /tmp directory.
_DEFAULT_DB_PATH = (
    Path(tempfile.gettempdir()) / "phishguard.db"
    if os.environ.get("VERCEL") == "1"
    else BASE_DIR / "phishguard.db"
)
DATABASE_PATH = Path(os.environ.get("PHISHGUARD_DB_PATH", str(_DEFAULT_DB_PATH)))


# ---------------------------------------------------------------------------
# API settings
# ---------------------------------------------------------------------------

API_TITLE = "PhishGuard API"
API_VERSION = "1.0.0"
API_DESCRIPTION = (
    "Phishing email and scam/spam SMS detection API. "
    "ML predictions are statistical estimates, not guarantees of safety."
)

# Comma-separated list of allowed origins (frontend dev/preview servers)
CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "PHISHGUARD_CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000,"
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:4173,http://127.0.0.1:4173",
    ).split(",")
    if origin.strip()
]

# ---------------------------------------------------------------------------
# Input validation limits
# ---------------------------------------------------------------------------

MAX_EMAIL_LENGTH = int(os.environ.get("PHISHGUARD_MAX_EMAIL_LENGTH", 20000))
MAX_SMS_LENGTH = int(os.environ.get("PHISHGUARD_MAX_SMS_LENGTH", 4096))
MAX_BATCH_SIZE = int(os.environ.get("PHISHGUARD_MAX_BATCH_SIZE", 50))

# Absolute cap on raw request body size (bytes)
MAX_REQUEST_BODY_BYTES = int(
    os.environ.get("PHISHGUARD_MAX_REQUEST_BODY_BYTES", 1_000_000)
)

# ---------------------------------------------------------------------------
# Privacy settings
# ---------------------------------------------------------------------------

# When False (default), full message text is NOT written to the history DB.
STORE_MESSAGE_CONTENT = os.environ.get(
    "PHISHGUARD_STORE_MESSAGE_CONTENT", "false"
).lower() in ("1", "true", "yes")

# History pagination defaults
HISTORY_DEFAULT_LIMIT = int(os.environ.get("PHISHGUARD_HISTORY_DEFAULT_LIMIT", 20))
HISTORY_MAX_LIMIT = int(os.environ.get("PHISHGUARD_HISTORY_MAX_LIMIT", 100))

# ---------------------------------------------------------------------------
# ML settings
# ---------------------------------------------------------------------------

RANDOM_SEED = int(os.environ.get("PHISHGUARD_RANDOM_SEED", 42))
TEST_SIZE = float(os.environ.get("PHISHGUARD_TEST_SIZE", 0.2))
