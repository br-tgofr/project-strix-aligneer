from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum


class UserRole(str, Enum):
    """Supported authorization roles in the ERP."""

    ADMIN = "admin"
    MANAGER = "manager"
    OPERATOR = "operator"


@dataclass(slots=True)
class User:
    """Domain entity representing an authenticated ERP user."""

    id: str
    full_name: str
    email: str
    hashed_password: str
    role: UserRole = UserRole.OPERATOR
    is_active: bool = True
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
