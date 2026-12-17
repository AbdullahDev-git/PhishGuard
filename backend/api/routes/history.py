"""Prediction history endpoints (list, detail, delete)."""

import logging

from fastapi import APIRouter, HTTPException, Query

import config
from schemas.common import DeleteOut, HistoryDetailOut, HistoryPageOut
from services import history_service

logger = logging.getLogger("phishguard.api")

router = APIRouter(prefix="/api/v1/history", tags=["history"])


@router.get("", response_model=HistoryPageOut, summary="List prediction history")
def list_history(
    limit: int = Query(
        default=config.HISTORY_DEFAULT_LIMIT,
        ge=1,
        le=config.HISTORY_MAX_LIMIT,
        description="Number of records to return (1-100)",
    ),
    offset: int = Query(default=0, ge=0, description="Records to skip"),
) -> HistoryPageOut:
    total, items = history_service.list_predictions(limit, offset)
    return HistoryPageOut(total=total, limit=limit, offset=offset, items=items)


@router.get(
    "/{prediction_id}",
    response_model=HistoryDetailOut,
    summary="Get one prediction record",
)
def get_history_item(prediction_id: str) -> HistoryDetailOut:
    item = history_service.get_prediction(prediction_id)
    if item is None:
        raise HTTPException(
            status_code=404,
            detail=f"No prediction found with id '{prediction_id}'",
        )
    return item


@router.delete(
    "/{prediction_id}",
    response_model=DeleteOut,
    summary="Delete one prediction record",
)
def delete_history_item(prediction_id: str) -> DeleteOut:
    deleted = history_service.delete_prediction(prediction_id)
    if not deleted:
        raise HTTPException(
            status_code=404,
            detail=f"No prediction found with id '{prediction_id}'",
        )
    return DeleteOut(deleted=True, prediction_id=prediction_id)
