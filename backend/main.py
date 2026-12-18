"""
PhishGuard backend — FastAPI application entry point.

Start (from backend/):
    python -m uvicorn main:app --reload
    python -m uvicorn main:app --host 127.0.0.1 --port 8000

Swagger docs: http://127.0.0.1:8000/docs
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles

import config
from api.routes import analyze, health, history, models, statistics
from database.connection import init_db
from services.model_loader import ModelNotAvailableError, model_status

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger("phishguard")


# ---------------------------------------------------------------------------
# Application lifecycle
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    db_path = init_db()
    logger.info("Database initialized: %s", db_path)
    status = model_status()
    for modality, entry in status.items():
        if entry["available"]:
            logger.info(
                "Model '%s' available (algorithm=%s, loaded=%s)",
                modality,
                entry["algorithm"],
                entry["loaded"],
            )
        else:
            logger.warning("Model '%s' NOT available: %s", modality, entry["error"])
    yield


app = FastAPI(
    title=config.API_TITLE,
    version=config.API_VERSION,
    description=config.API_DESCRIPTION,
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# CORS (origins come from environment configuration)
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Request size limit
# ---------------------------------------------------------------------------
@app.middleware("http")
async def limit_request_size(request: Request, call_next):
    content_length = request.headers.get("content-length")
    if content_length and content_length.isdigit():
        if int(content_length) > config.MAX_REQUEST_BODY_BYTES:
            return JSONResponse(
                status_code=413,
                content={
                    "detail": (
                        f"Request body exceeds the maximum size of "
                        f"{config.MAX_REQUEST_BODY_BYTES} bytes"
                    )
                },
            )
    return await call_next(request)


# ---------------------------------------------------------------------------
# Exception handlers — safe errors, no stack traces leaked
# ---------------------------------------------------------------------------
@app.exception_handler(ModelNotAvailableError)
async def model_unavailable_handler(request: Request, exc: ModelNotAvailableError):
    logger.error("Model unavailable: %s", exc)
    return JSONResponse(status_code=503, content={"detail": str(exc)})


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Please try again later."},
    )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
app.include_router(health.router)
app.include_router(analyze.router)
app.include_router(history.router)
app.include_router(statistics.router)
app.include_router(models.router)

# ---------------------------------------------------------------------------
# Frontend (optional) — serve the built React app when frontend/dist exists.
#
# Registration order matters: everything above (API routes, /docs, /openapi.json)
# is matched BEFORE the catch-all below, so no endpoint can be shadowed.
# The guard keeps API-ish unknown paths returning JSON 404 instead of HTML.
# ---------------------------------------------------------------------------
if config.DIST_DIR.is_dir():
    _assets_dir = config.DIST_DIR / "assets"
    if _assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=_assets_dir), name="assets")

    # First path segment that must stay JSON (never index.html)
    _JSON_404_SEGMENTS = {"api", "docs", "redoc", "openapi", "openapi.json"}

    @app.get("/{full_path:path}", include_in_schema=False)
    async def spa_index(full_path: str) -> Response:
        first_segment = full_path.split("/", 1)[0]
        if first_segment in _JSON_404_SEGMENTS:
            # Unknown API/docs path -> plain 404, exactly like a missing route
            return JSONResponse(status_code=404, content={"detail": "Not Found"})

        if full_path:
            # Serve real files (favicon.svg, robots.txt, ...) with a
            # path-traversal guard: never escape frontend/dist.
            candidate = (config.DIST_DIR / full_path).resolve()
            if candidate.is_file() and candidate.is_relative_to(config.DIST_DIR):
                return FileResponse(candidate)

        # Everything else (/, /app/scanner, unknown) -> SPA entry point
        return FileResponse(config.DIST_DIR / "index.html")


# ---------------------------------------------------------------------------
# Database init at import time (idempotent: CREATE TABLE IF NOT EXISTS).
# The lifespan hook above does the same; this second call covers serverless
# platforms (e.g. Vercel) that may not run ASGI lifespan events.
# ---------------------------------------------------------------------------
try:
    init_db()
except Exception:  # pragma: no cover - never block startup on DB init
    logger.warning("Database init at import failed", exc_info=True)
