from __future__ import annotations

from typing import Any, Dict


class DomainException(Exception):
    """Base exception for all business and domain errors."""

    status_code: int = 400
    error_code: str = "DOMAIN_ERROR"

    def __init__(
        self,
        message: str,
        error_code: str | None = None,
        status_code: int | None = None,
        details: Dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        if error_code is not None:
            self.error_code = error_code
        if status_code is not None:
            self.status_code = status_code
        self.details = details or {}


class EntityNotFoundException(DomainException):
    """Raised when a requested domain entity does not exist."""

    status_code = 404
    error_code = "ENTITY_NOT_FOUND"


class DuplicateEntityException(DomainException):
    """Raised when a unique constraint (such as SKU or email) is violated."""

    status_code = 409
    error_code = "DUPLICATE_ENTITY"


class InsufficientStockException(DomainException):
    """Raised when an outgoing stock movement exceeds available product quantity."""

    status_code = 422
    error_code = "INSUFFICIENT_STOCK"


class AuthenticationException(DomainException):
    """Raised when user credentials or JWT token are invalid or expired."""

    status_code = 401
    error_code = "AUTHENTICATION_FAILED"


class AuthorizationException(DomainException):
    """Raised when an authenticated user lacks the required role or permission."""

    status_code = 403
    error_code = "AUTHORIZATION_DENIED"
