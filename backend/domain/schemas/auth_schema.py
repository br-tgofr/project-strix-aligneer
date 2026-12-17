from __future__ import annotations

from pydantic import BaseModel, Field

from domain.entities.user import UserRole

EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"


class LoginRequest(BaseModel):
    """Payload for user authentication."""

    email: str = Field(min_length=5, max_length=254, pattern=EMAIL_PATTERN)
    password: str = Field(min_length=6, max_length=128)


class UserResponse(BaseModel):
    """Public user representation returned by auth endpoints."""

    id: str
    full_name: str
    email: str
    role: UserRole


class TokenResponse(BaseModel):
    """JWT access token response."""

    access_token: str
    token_type: str = "bearer"
    expires_in_minutes: int
    user: UserResponse
