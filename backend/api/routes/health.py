"""API info and health endpoints."""

import logging
from datetime import datetime, timezone

from fastapi import APIRouter

import config
from database.connection import database_available
from schemas.common import ApiInfoOut, HealthOut
from services.model_loader import model_status

logger = logging.getLogger("phishguard.api")

router = APIRouter(tags=["health"])


@router.get("/", response_model=ApiInfoOut, summary="Basic API information")
def get_api_info() -> ApiInfoOut:
    return ApiInfoOut(
        name=config.API_TITLE,
        version=config.API_VERSION,
        description=config.API_DESCRIPTION,
        status="running",
        docs_url="/docs",
    )


@router.get("/health", response_model=HealthOut, summary="API and model health")
def get_health() -> HealthOut:
    models = model_status()
    db_ok = database_available()

    all_available = all(m["available"] for m in models.values())
    status = "ok" if all_available and db_ok else "degraded"

    missing = [name for name, m in models.items() if not m["available"]]
    if missing:
        message = (
            "Model(s) not available: " + ", ".join(missing)
            + ". Train them from backend/ with: python ml/train_email.py "
            + "and python ml/train_sms.py"
        )
    elif not db_ok:
        message = "Database is not reachable"
    else:
        message = "All systems operational"

    return HealthOut(
        status=status,
        version=config.API_VERSION,
        database="ok" if db_ok else "error",
        models=models,
        message=message,
    )
