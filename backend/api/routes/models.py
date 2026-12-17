"""Trained-model metadata and evaluation metrics for the UI."""

import json
import logging
from datetime import datetime, timezone

from fastapi import APIRouter

import config

logger = logging.getLogger("phishguard.api")

router = APIRouter(prefix="/api/v1", tags=["models"])


def _load_metadata(path) -> dict | None:
    if not path.exists():
        return None
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        logger.warning("Could not read model metadata %s: %s", path, exc)
        return None


@router.get(
    "/models",
    summary="Trained model metadata and measured evaluation metrics",
)
def get_models() -> dict:
    """Returns per-model training metadata and evaluation results.

    All values come from models/metadata/*.json which are written by the
    training scripts — nothing here is hardcoded or fabricated.
    """
    email = _load_metadata(config.EMAIL_METADATA_PATH)
    sms = _load_metadata(config.SMS_METADATA_PATH)

    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "models": {
            "email": {
                "available": email is not None,
                "metadata": email,
                "error": None
                if email is not None
                else "Not trained yet. Run: python ml/train_email.py",
            },
            "sms": {
                "available": sms is not None,
                "metadata": sms,
                "error": None
                if sms is not None
                else "Not trained yet. Run: python ml/train_sms.py",
            },
        },
    }
