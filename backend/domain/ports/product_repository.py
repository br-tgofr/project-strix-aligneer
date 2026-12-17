from __future__ import annotations

from typing import List, Protocol

from domain.entities.product import Product
from domain.entities.stock_movement import StockMovement


class ProductRepositoryPort(Protocol):
    """Port defining persistence operations for products and stock movements."""

    async def list_all(self, search: str | None = None) -> List[Product]:
        """List active products, optionally filtered by name or SKU."""
        ...

    async def get_by_id(self, product_id: str) -> Product | None:
        """Fetch a product by unique identifier."""
        ...

    async def get_by_sku(self, sku: str) -> Product | None:
        """Fetch a product by normalized SKU."""
        ...

    async def save(self, product: Product) -> Product:
        """Persist or update a product entity."""
        ...

    async def record_movement(self, movement: StockMovement) -> StockMovement:
        """Persist a stock movement record."""
        ...

    async def list_movements(self, product_id: str | None = None) -> List[StockMovement]:
        """List recorded stock movements, optionally filtered by product_id."""
        ...
