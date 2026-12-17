from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, Query, status

from adapters.http.dependencies import get_product_service
from domain.entities.user import UserRole
from domain.schemas.product_schema import (
    ProductCreateRequest,
    ProductResponse,
    StockMovementCreateRequest,
    StockMovementResponse,
    StockSummaryResponse,
)
from domain.services.product_service import ProductService
from security.auth_dependencies import AuthenticatedUser, get_current_user, require_roles

product_router = APIRouter(prefix="/products", tags=["Products & Stock"])


@product_router.get("", response_model=List[ProductResponse])
async def list_products(
    search: Optional[str] = Query(default=None, max_length=100),
    _: AuthenticatedUser = Depends(get_current_user),
    product_service: ProductService = Depends(get_product_service),
) -> List[ProductResponse]:
    """List active inventory products."""
    return await product_service.list_products(search=search)


@product_router.post(
    "",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_product(
    payload: ProductCreateRequest,
    _: AuthenticatedUser = Depends(require_roles(UserRole.ADMIN, UserRole.MANAGER)),
    product_service: ProductService = Depends(get_product_service),
) -> ProductResponse:
    """Register a new product in the ERP inventory."""
    return await product_service.create_product(payload)


@product_router.get("/summary", response_model=StockSummaryResponse)
async def get_stock_summary(
    _: AuthenticatedUser = Depends(get_current_user),
    product_service: ProductService = Depends(get_product_service),
) -> StockSummaryResponse:
    """Return aggregated inventory KPIs and recent movements."""
    return await product_service.get_stock_summary()


@product_router.post(
    "/movements",
    response_model=StockMovementResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register_stock_movement(
    payload: StockMovementCreateRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
    product_service: ProductService = Depends(get_product_service),
) -> StockMovementResponse:
    """Register an IN or OUT stock movement."""
    return await product_service.register_stock_movement(
        payload=payload,
        performed_by=current_user.user_id,
    )
