"""Application statistics endpoint."""

import logging

from fastapi import APIRouter

from schemas.common import StatisticsOut
from services import history_service

logger = logging.getLogger("phishguard.api")

router = APIRouter(prefix="/api/v1", tags=["statistics"])


@router.get(
    "/statistics",
    response_model=StatisticsOut,
    summary="Aggregated application statistics",
)
def get_statistics() -> StatisticsOut:
    return StatisticsOut(**history_service.get_statistics())
