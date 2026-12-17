from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone


@dataclass(slots=True)
class Category:
    """Domain entity representing a product category."""

    id: str
    name: str
    description: str | None = None
    color_hex: str = "#2563EB"
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
