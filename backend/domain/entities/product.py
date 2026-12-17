from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from decimal import Decimal


@dataclass(slots=True)
class Product:
    """Domain entity representing an inventory product."""

    id: str
    sku: str
    name: str
    category_id: str
    unit_cost: Decimal
    sale_price: Decimal
    current_quantity: int = 0
    min_stock_level: int = 5
    supplier_id: str | None = None
    unit_of_measure: str = "UN"
    is_active: bool = True
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))

    @property
    def is_low_stock(self) -> bool:
        """Return True when current stock is at or below minimum threshold."""
        return self.current_quantity <= self.min_stock_level

    @property
    def total_cost_value(self) -> Decimal:
        """Return total inventory valuation at unit cost."""
        return self.unit_cost * Decimal(self.current_quantity)
