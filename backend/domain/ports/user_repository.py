from __future__ import annotations

from typing import Protocol

from domain.entities.user import User


class UserRepositoryPort(Protocol):
    """Port defining persistence operations for ERP users."""

    async def get_by_email(self, email: str) -> User | None:
        """Fetch a user by email address."""
        ...

    async def get_by_id(self, user_id: str) -> User | None:
        """Fetch a user by unique identifier."""
        ...

    async def save(self, user: User) -> User:
        """Persist or update a user entity."""
        ...
