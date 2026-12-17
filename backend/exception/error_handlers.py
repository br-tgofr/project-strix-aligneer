from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any, Dict

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from exception.domain_exceptions import DomainException
from middleware.correlation_id_middleware import CORRELATION_ID_HEADER, get_correlation_id

logger = logging.getLogger("exception.error_handlers")


def build_error_payload(
    error_code: str,
    message: str,
    details: Dict[str, Any] | list[Any] | None = None,
) -> Dict[str, Any]:
    """Build a standardized JSON error payload with correlation_id and UTC timestamp."""
    return {
        "error_code": error_code,
        "message": message,
        "details": details if details is not None else {},
        "correlation_id": get_correlation_id() or "-",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


def _json_error_response(status_code: int, payload: Dict[str, Any]) -> JSONResponse:
    response = JSONResponse(status_code=status_code, content=payload)
    correlation_id = get_correlation_id()
    if correlation_id:
        response.headers[CORRELATION_ID_HEADER] = correlation_id
    return response


async def domain_exception_handler(request: Request, exc: DomainException) -> JSONResponse:
    """Handle custom domain exceptions with their configured HTTP status and error code."""
    logger.warning(
        "domain_exception path=%s error_code=%s message=%s",
        request.url.path,
        exc.error_code,
        exc.message,
    )
    payload = build_error_payload(
        error_code=exc.error_code,
        message=exc.message,
        details=exc.details,
    )
    return _json_error_response(exc.status_code, payload)


async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError,
) -> JSONResponse:
    """Handle FastAPI/Pydantic request validation errors in the standard format."""
    logger.warning("validation_error path=%s errors=%s", request.url.path, exc.errors())
    payload = build_error_payload(
        error_code="VALIDATION_ERROR",
        message="Invalid request parameters or payload.",
        details={"fields": exc.errors()},
    )
    return _json_error_response(422, payload)


async def http_exception_handler(
    request: Request,
    exc: StarletteHTTPException,
) -> JSONResponse:
    """Handle standard Starlette/FastAPI HTTP exceptions."""
    logger.warning(
        "http_exception path=%s status_code=%s detail=%s",
        request.url.path,
        exc.status_code,
        exc.detail,
    )
    payload = build_error_payload(
        error_code=f"HTTP_{exc.status_code}",
        message=str(exc.detail),
    )
    return _json_error_response(exc.status_code, payload)


async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Catch-all handler preventing internal stack traces from leaking to clients."""
    logger.exception("unhandled_exception path=%s", request.url.path, exc_info=exc)
    payload = build_error_payload(
        error_code="INTERNAL_SERVER_ERROR",
        message="An unexpected internal error occurred.",
    )
    return _json_error_response(500, payload)


def register_exception_handlers(app: FastAPI) -> None:
    """Register all global exception handlers on the FastAPI application."""
    app.add_exception_handler(DomainException, domain_exception_handler)  # type: ignore[arg-type]
    app.add_exception_handler(RequestValidationError, validation_exception_handler)  # type: ignore[arg-type]
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)  # type: ignore[arg-type]
    app.add_exception_handler(Exception, unhandled_exception_handler)
