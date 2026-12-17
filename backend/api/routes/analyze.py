"""Analysis endpoints: email, SMS, and batch."""

import logging

from fastapi import APIRouter

from schemas.prediction import (
    BatchAnalyzeIn,
    BatchPredictionOut,
    EmailAnalyzeIn,
    PredictionOut,
    SmsAnalyzeIn,
)
from services import history_service, prediction_service

logger = logging.getLogger("phishguard.api")

router = APIRouter(prefix="/api/v1/analyze", tags=["analyze"])


@router.post(
    "/email",
    response_model=PredictionOut,
    summary="Analyze an email message",
)
def analyze_email(payload: EmailAnalyzeIn) -> PredictionOut:
    result = prediction_service.analyze(payload.text, "email")
    history_service.save_prediction(result, message_content=payload.text)
    return result


@router.post(
    "/sms",
    response_model=PredictionOut,
    summary="Analyze an SMS message",
)
def analyze_sms(payload: SmsAnalyzeIn) -> PredictionOut:
    result = prediction_service.analyze(payload.text, "sms")
    history_service.save_prediction(result, message_content=payload.text)
    return result


@router.post(
    "/batch",
    response_model=BatchPredictionOut,
    summary="Analyze multiple messages with one model",
)
def analyze_batch(payload: BatchAnalyzeIn) -> BatchPredictionOut:
    results = [
        prediction_service.analyze(text, payload.message_type)
        for text in payload.messages
    ]
    for result, text in zip(results, payload.messages):
        history_service.save_prediction(result, message_content=text)

    risk_counts = {"Low": 0, "Medium": 0, "High": 0}
    for result in results:
        risk_counts[result["risk_level"]] += 1

    return BatchPredictionOut(
        message_type=payload.message_type,
        count=len(results),
        risk_counts=risk_counts,
        results=results,
    )
