from __future__ import annotations

import logging
from functools import lru_cache

from adapters.persistence.in_memory_repositories import (
    InMemoryProductRepository,
    InMemoryUserRepository,
)
from adapters.persistence.mongodb_connection import get_mongodb_database
from adapters.persistence.mongodb_repositories import (
    MongoProductRepository,
    MongoUserRepository,
)
from domain.ports.product_repository import ProductRepositoryPort
from domain.ports.user_repository import UserRepositoryPort
from domain.services.product_service import ProductService

logger = logging.getLogger("adapters.http.dependencies")


@lru_cache(maxsize=1)
def get_user_repository() -> UserRepositoryPort:
    """Return MongoUserRepository when MONGODB_URI is set, else InMemoryUserRepository."""
    database = get_mongodb_database()
    if database is not None:
        logger.info("using_mongodb_user_repository")
        return MongoUserRepository(database=database)
    logger.info("using_in_memory_user_repository")
    return InMemoryUserRepository()


@lru_cache(maxsize=1)
def get_product_repository() -> ProductRepositoryPort:
    """Return MongoProductRepository when MONGODB_URI is set, else InMemoryProductRepository."""
    database = get_mongodb_database()
    if database is not None:
        logger.info("using_mongodb_product_repository")
        return MongoProductRepository(database=database)
    logger.info("using_in_memory_product_repository")
    return InMemoryProductRepository()


def get_product_service() -> ProductService:
    """Build ProductService with its repository dependency."""
    return ProductService(product_repository=get_product_repository())
