from __future__ import annotations

import logging
import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import List

from domain.entities.product import Product
from domain.entities.stock_movement import MovementType, StockMovement
from domain.ports.product_repository import ProductRepositoryPort
from domain.schemas.product_schema import (
    ProductCreateRequest,
    ProductResponse,
    StockMovementCreateRequest,
    StockMovementResponse,
    StockSummaryResponse,
)
from exception.domain_exceptions import (
    DuplicateEntityException,
    EntityNotFoundException,
    InsufficientStockException,
)

logger = logging.getLogger("domain.services.product_service")


class ProductService:
    """Use cases for product catalog and inventory stock movements."""

    def __init__(self, product_repository: ProductRepositoryPort) -> None:
        self._product_repository = product_repository

    async def list_products(self, search: str | None = None) -> List[ProductResponse]:
        """List active products with optional search query."""
        products = await self._product_repository.list_all(search=search)
        return [self._to_product_response(product) for product in products]

    async def create_product(self, payload: ProductCreateRequest) -> ProductResponse:
        """Create a new product ensuring SKU uniqueness."""
        normalized_sku = payload.sku.strip().upper()
        existing = await self._product_repository.get_by_sku(normalized_sku)
        if existing is not None:
            raise DuplicateEntityException(
                message=f"Product with SKU '{normalized_sku}' already exists.",
                details={"sku": normalized_sku},
            )

        now = datetime.now(timezone.utc)
        product = Product(
            id=str(uuid.uuid4()),
            sku=normalized_sku,
            name=payload.name.strip(),
            category_id=payload.category_id.strip(),
            unit_cost=payload.unit_cost,
            sale_price=payload.sale_price,
            current_quantity=payload.initial_quantity,
            min_stock_level=payload.min_stock_level,
            supplier_id=payload.supplier_id,
            unit_of_measure=payload.unit_of_measure.strip().upper(),
            created_at=now,
            updated_at=now,
        )
        saved_product = await self._product_repository.save(product)
        logger.info("product_created product_id=%s sku=%s", saved_product.id, saved_product.sku)
        return self._to_product_response(saved_product)

    async def register_stock_movement(
        self,
        payload: StockMovementCreateRequest,
        performed_by: str,
    ) -> StockMovementResponse:
        """Apply an IN or OUT stock movement enforcing non-negative inventory."""
        product = await self._product_repository.get_by_id(payload.product_id)
        if product is None:
            raise EntityNotFoundException(
                message=f"Product '{payload.product_id}' was not found.",
                details={"product_id": payload.product_id},
            )

        if payload.movement_type == MovementType.OUT:
            if product.current_quantity < payload.quantity:
                raise InsufficientStockException(
                    message=(
                        f"Insufficient stock for product '{product.sku}'. "
                        f"Available: {product.current_quantity}, requested: {payload.quantity}."
                    ),
                    details={
                        "product_id": product.id,
                        "available_quantity": product.current_quantity,
                        "requested_quantity": payload.quantity,
                    },
                )
            product.current_quantity -= payload.quantity
        else:
            product.current_quantity += payload.quantity

        product.updated_at = datetime.now(timezone.utc)
        await self._product_repository.save(product)

        movement = StockMovement(
            id=str(uuid.uuid4()),
            product_id=product.id,
            movement_type=payload.movement_type,
            quantity=payload.quantity,
            reason=payload.reason.strip(),
            performed_by=performed_by,
            reference_document=payload.reference_document,
        )
        saved_movement = await self._product_repository.record_movement(movement)
        logger.info(
            "stock_movement_recorded movement_id=%s product_id=%s type=%s quantity=%s",
            saved_movement.id,
            product.id,
            saved_movement.movement_type.value,
            saved_movement.quantity,
        )
        return self._to_movement_response(saved_movement)

    async def get_stock_summary(self) -> StockSummaryResponse:
        """Compute inventory KPIs for the dashboard."""
        products = await self._product_repository.list_all()
        movements = await self._product_repository.list_movements()

        total_units = sum(product.current_quantity for product in products)
        total_value = sum(
            (product.total_cost_value for product in products),
            start=Decimal("0.00"),
        )
        low_stock_count = sum(1 for product in products if product.is_low_stock)

        return StockSummaryResponse(
            total_products=len(products),
            total_units_in_stock=total_units,
            total_inventory_value=total_value,
            low_stock_count=low_stock_count,
            recent_movements=[self._to_movement_response(item) for item in movements[:10]],
        )

    @staticmethod
    def _to_product_response(product: Product) -> ProductResponse:
        return ProductResponse(
            id=product.id,
            sku=product.sku,
            name=product.name,
            category_id=product.category_id,
            unit_cost=product.unit_cost,
            sale_price=product.sale_price,
            current_quantity=product.current_quantity,
            min_stock_level=product.min_stock_level,
            is_low_stock=product.is_low_stock,
            total_cost_value=product.total_cost_value,
            supplier_id=product.supplier_id,
            unit_of_measure=product.unit_of_measure,
            is_active=product.is_active,
            created_at=product.created_at,
            updated_at=product.updated_at,
        )

    @staticmethod
    def _to_movement_response(movement: StockMovement) -> StockMovementResponse:
        return StockMovementResponse(
            id=movement.id,
            product_id=movement.product_id,
            movement_type=movement.movement_type,
            quantity=movement.quantity,
            reason=movement.reason,
            performed_by=movement.performed_by,
            reference_document=movement.reference_document,
            created_at=movement.created_at,
        )
