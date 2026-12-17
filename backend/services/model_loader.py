"""
Lazy, thread-safe loading of trained model artifacts.

Each modality has its own self-contained artifact:
    {vectorizer, model, labels, algorithm, ...}
so email and SMS pipelines can never share the wrong vectorizer.
"""

import logging
import threading

import joblib

import config

logger = logging.getLogger("phishguard.models")


class ModelNotAvailableError(RuntimeError):
    """Raised when a requested model cannot be loaded."""


_cache: dict[str, dict] = {}
_lock = threading.Lock()

_MODALITY_PATHS = {
    "email": config.EMAIL_MODEL_PATH,
    "sms": config.SMS_MODEL_PATH,
}
_TRAIN_COMMANDS = {
    "email": "python ml/train_email.py",
    "sms": "python ml/train_sms.py",
}


def _load(modality: str) -> dict:
    path = _MODALITY_PATHS[modality]
    if not path.exists():
        raise ModelNotAvailableError(
            f"The {modality} model is not available: file not found at '{path}'. "
            f"Train it first with: {_TRAIN_COMMANDS[modality]} (run from the backend/ directory)."
        )
    try:
        artifact = joblib.load(path)
    except Exception as exc:  # corrupt/incompatible artifact
        raise ModelNotAvailableError(
            f"The {modality} model could not be loaded from '{path}': {exc}. "
            f"Retrain it with: {_TRAIN_COMMANDS[modality]}"
        ) from exc

    for key in ("vectorizer", "model"):
        if key not in artifact:
            raise ModelNotAvailableError(
                f"The {modality} model artifact is invalid (missing '{key}'). "
                f"Retrain it with: {_TRAIN_COMMANDS[modality]}"
            )
    if not hasattr(artifact["model"], "predict") or not hasattr(
        artifact["vectorizer"], "transform"
    ):
        raise ModelNotAvailableError(
            f"The {modality} model artifact is invalid (unexpected objects). "
            f"Retrain it with: {_TRAIN_COMMANDS[modality]}"
        )

    logger.info(
        "Loaded %s model (%s, %s features)",
        modality,
        artifact.get("algorithm", "unknown"),
        len(artifact["vectorizer"].vocabulary_),
    )
    return artifact


def get_artifact(modality: str) -> dict:
    """Return the cached artifact for 'email' or 'sms', loading it once."""
    if modality not in _MODALITY_PATHS:
        raise ValueError(f"Unknown modality '{modality}' (expected 'email' or 'sms')")

    with _lock:
        if modality not in _cache:
            _cache[modality] = _load(modality)
        return _cache[modality]


def model_status() -> dict:
    """Status of both models for the /health endpoint (no exceptions)."""
    status = {}
    for modality, path in _MODALITY_PATHS.items():
        available = path.exists()
        entry = {
            "available": available,
            "loaded": modality in _cache,
            "algorithm": _cache.get(modality, {}).get("algorithm"),
            "error": None,
        }
        if not available:
            entry["error"] = (
                f"Model file not found at '{path}'. "
                f"Train it with: {_TRAIN_COMMANDS[modality]}"
            )
        elif modality not in _cache:
            # File exists but not yet loaded -> attempt a background-free lazy check
            try:
                artifact = _load(modality)
                _cache[modality] = artifact
                entry["loaded"] = True
                entry["algorithm"] = artifact.get("algorithm")
            except ModelNotAvailableError as exc:
                entry["error"] = str(exc)
        status[modality] = entry
    return status


def reset_cache() -> None:
    """Clear the in-memory cache (used by tests)."""
    with _lock:
        _cache.clear()
