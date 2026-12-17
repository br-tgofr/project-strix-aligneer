from __future__ import annotations

from datetime import datetime, timezone
from typing import Dict

from fastapi import APIRouter

from config.settings import get_settings
from middleware.correlation_id_middleware import get_correlation_id

health_router = APIRouter(tags=["Health"])


@health_router.get("/health")
async def health_check() -> Dict[str, str]:
    """Return service health status and current correlation_id."""
    settings = get_settings()
    return {
        "status": "healthy",
        "service": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment,
        "correlation_id": get_correlation_id() or "-",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
