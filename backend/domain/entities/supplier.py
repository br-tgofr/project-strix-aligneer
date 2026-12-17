from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone


@dataclass(slots=True)
class Supplier:
    """Domain entity representing a product supplier."""

    id: str
    company_name: str
    tax_id: str
    contact_email: str | None = None
    contact_phone: str | None = None
    is_active: bool = True
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
