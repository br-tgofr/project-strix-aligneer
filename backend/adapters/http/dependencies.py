from __future__ import annotations

from functools import lru_cache

from adapters.persistence.in_memory_repositories import (
    InMemoryProductRepository,
    InMemoryUserRepository,
)
from domain.services.product_service import ProductService


@lru_cache(maxsize=1)
def get_user_repository() -> InMemoryUserRepository:
    """Return singleton user repository instance."""
    return InMemoryUserRepository()


@lru_cache(maxsize=1)
def get_product_repository() -> InMemoryProductRepository:
    """Return singleton product repository instance."""
    return InMemoryProductRepository()


def get_product_service() -> ProductService:
    """Build ProductService with its repository dependency."""
    return ProductService(product_repository=get_product_repository())
