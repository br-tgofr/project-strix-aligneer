from __future__ import annotations

import logging
import time
import uuid
from contextvars import ContextVar

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint

CORRELATION_ID_HEADER = "X-Correlation-ID"
_correlation_id_ctx: ContextVar[str | None] = ContextVar("correlation_id", default=None)

logger = logging.getLogger("middleware.correlation_id")


def get_correlation_id() -> str | None:
    """Return the correlation_id bound to the current async execution context."""
    return _correlation_id_ctx.get()


def set_correlation_id(correlation_id: str) -> None:
    """Bind a correlation_id to the current async execution context."""
    _correlation_id_ctx.set(correlation_id)


class CorrelationIdMiddleware(BaseHTTPMiddleware):
    """Generates or propagates X-Correlation-ID across requests, logs, and responses."""

    async def dispatch(
        self,
        request: Request,
        call_next: RequestResponseEndpoint,
    ) -> Response:
        incoming_id = request.headers.get(CORRELATION_ID_HEADER)
        correlation_id = incoming_id.strip() if incoming_id and incoming_id.strip() else str(uuid.uuid4())
        token = _correlation_id_ctx.set(correlation_id)

        start_time = time.perf_counter()
        logger.info("request_started method=%s path=%s", request.method, request.url.path)

        try:
            response = await call_next(request)
            elapsed_ms = (time.perf_counter() - start_time) * 1000
            response.headers[CORRELATION_ID_HEADER] = correlation_id
            logger.info(
                "request_finished method=%s path=%s status_code=%s duration_ms=%.2f",
                request.method,
                request.url.path,
                response.status_code,
                elapsed_ms,
            )
            return response
        finally:
            _correlation_id_ctx.reset(token)
