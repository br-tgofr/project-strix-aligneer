from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum


class MovementType(str, Enum):
    """Inventory stock movement direction."""

    IN = "IN"
    OUT = "OUT"


@dataclass(slots=True)
class StockMovement:
    """Domain entity representing an inventory entry or exit movement."""

    id: str
    product_id: str
    movement_type: MovementType
    quantity: int
    reason: str
    performed_by: str
    reference_document: str | None = None
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
