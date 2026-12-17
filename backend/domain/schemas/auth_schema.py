from __future__ import annotations

from pydantic import BaseModel, EmailStr, Field

from domain.entities.user import UserRole


class LoginRequest(BaseModel):
    """Payload for user authentication."""

    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class UserResponse(BaseModel):
    """Public user representation returned by auth endpoints."""

    id: str
    full_name: str
    email: EmailStr
    role: UserRole


class TokenResponse(BaseModel):
    """JWT access token response."""

    access_token: str
    token_type: str = "bearer"
    expires_in_minutes: int
    user: UserResponse
