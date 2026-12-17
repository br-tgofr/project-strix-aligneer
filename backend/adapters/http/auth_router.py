from __future__ import annotations

import logging

from fastapi import APIRouter, Depends

from adapters.http.dependencies import get_user_repository
from adapters.persistence.in_memory_repositories import InMemoryUserRepository
from config.settings import get_settings
from domain.schemas.auth_schema import LoginRequest, TokenResponse, UserResponse
from exception.domain_exceptions import AuthenticationException
from security.auth_dependencies import AuthenticatedUser, get_current_user
from security.jwt_handler import create_access_token
from security.password_hasher import verify_password

auth_router = APIRouter(prefix="/auth", tags=["Authentication"])
logger = logging.getLogger("adapters.http.auth_router")


@auth_router.post("/login", response_model=TokenResponse)
async def login(
    payload: LoginRequest,
    user_repository: InMemoryUserRepository = Depends(get_user_repository),
) -> TokenResponse:
    """Authenticate user credentials and issue a JWT access token."""
    user = await user_repository.get_by_email(payload.email)
    if user is None or not user.is_active:
        logger.warning("login_failed reason=user_not_found email=%s", payload.email)
        raise AuthenticationException(message="Invalid email or password.")

    if not verify_password(payload.password, user.hashed_password):
        logger.warning("login_failed reason=invalid_password email=%s", payload.email)
        raise AuthenticationException(message="Invalid email or password.")

    settings = get_settings()
    access_token = create_access_token(
        subject=user.id,
        email=user.email,
        role=user.role.value,
        full_name=user.full_name,
    )
    logger.info("login_succeeded user_id=%s role=%s", user.id, user.role.value)

    return TokenResponse(
        access_token=access_token,
        expires_in_minutes=settings.jwt_access_token_expire_minutes,
        user=UserResponse(
            id=user.id,
            full_name=user.full_name,
            email=user.email,
            role=user.role,
        ),
    )


@auth_router.get("/me", response_model=UserResponse)
async def get_authenticated_profile(
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> UserResponse:
    """Return the currently authenticated user profile from JWT."""
    return UserResponse(
        id=current_user.user_id,
        full_name=current_user.full_name,
        email=current_user.email,
        role=current_user.role,
    )
