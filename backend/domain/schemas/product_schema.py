from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import List, Optional

from pydantic import BaseModel, Field

from domain.entities.stock_movement import MovementType


class ProductCreateRequest(BaseModel):
    """Payload to register a new product in inventory."""

    sku: str = Field(min_length=2, max_length=64)
    name: str = Field(min_length=2, max_length=180)
    category_id: str = Field(min_length=1, max_length=64)
    unit_cost: Decimal = Field(ge=Decimal("0.00"))
    sale_price: Decimal = Field(ge=Decimal("0.00"))
    initial_quantity: int = Field(default=0, ge=0)
    min_stock_level: int = Field(default=5, ge=0)
    supplier_id: Optional[str] = None
    unit_of_measure: str = Field(default="UN", min_length=1, max_length=16)


class ProductResponse(BaseModel):
    """Serialized product returned by the API."""

    id: str
    sku: str
    name: str
    category_id: str
    unit_cost: Decimal
    sale_price: Decimal
    current_quantity: int
    min_stock_level: int
    is_low_stock: bool
    total_cost_value: Decimal
    supplier_id: Optional[str]
    unit_of_measure: str
    is_active: bool
    created_at: datetime
    updated_at: datetime


class StockMovementCreateRequest(BaseModel):
    """Payload to register an IN or OUT stock movement."""

    product_id: str
    movement_type: MovementType
    quantity: int = Field(gt=0)
    reason: str = Field(min_length=3, max_length=255)
    reference_document: Optional[str] = Field(default=None, max_length=100)


class StockMovementResponse(BaseModel):
    """Serialized stock movement returned by the API."""

    id: str
    product_id: str
    movement_type: MovementType
    quantity: int
    reason: str
    performed_by: str
    reference_document: Optional[str]
    created_at: datetime


class StockSummaryResponse(BaseModel):
    """Aggregated inventory KPIs for the dashboard."""

    total_products: int
    total_units_in_stock: int
    total_inventory_value: Decimal
    low_stock_count: int
    recent_movements: List[StockMovementResponse]
