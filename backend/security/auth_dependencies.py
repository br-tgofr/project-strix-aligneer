from __future__ import annotations

from dataclasses import dataclass
from typing import Callable, Optional, Tuple

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from domain.entities.user import UserRole
from exception.domain_exceptions import AuthenticationException, AuthorizationException
from security.jwt_handler import decode_access_token

_bearer_scheme = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class AuthenticatedUser:
    """Lightweight user context extracted from a verified JWT token."""

    user_id: str
    email: str
    full_name: str
    role: UserRole


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer_scheme),
) -> AuthenticatedUser:
    """Validate Bearer JWT token and return the authenticated user context."""
    if credentials is None or not credentials.credentials:
        raise AuthenticationException(message="Missing authentication credentials.")

    payload = decode_access_token(credentials.credentials)
    user_id = payload.get("sub")
    email = payload.get("email")
    role_raw = payload.get("role")
    full_name = payload.get("full_name", "")

    if not user_id or not email or not role_raw:
        raise AuthenticationException(message="Malformed authentication token payload.")

    try:
        role = UserRole(role_raw)
    except ValueError as exc:
        raise AuthenticationException(message="Invalid user role in token.") from exc

    return AuthenticatedUser(
        user_id=str(user_id),
        email=str(email),
        full_name=str(full_name),
        role=role,
    )


def require_roles(*allowed_roles: UserRole) -> Callable[..., AuthenticatedUser]:
    """Dependency factory enforcing RBAC roles on protected endpoints."""

    async def _role_checker(
        current_user: AuthenticatedUser = Depends(get_current_user),
    ) -> AuthenticatedUser:
        if current_user.role not in allowed_roles:
            allowed: Tuple[str, ...] = tuple(role.value for role in allowed_roles)
            raise AuthorizationException(
                message="You do not have permission to perform this action.",
                details={"required_roles": list(allowed)},
            )
        return current_user

    return _role_checker
