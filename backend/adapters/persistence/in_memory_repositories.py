from __future__ import annotations

from typing import Dict, List

from adapters.persistence.seed_data import (
    build_seed_movements,
    build_seed_products,
)
from config.settings import get_settings
from domain.entities.product import Product
from domain.entities.stock_movement import MovementType, StockMovement
from domain.entities.user import User, UserRole
from security.password_hasher import hash_password


class InMemoryUserRepository:
    """In-memory UserRepositoryPort implementation for local development and testing."""

    def __init__(self) -> None:
        self._users_by_id: Dict[str, User] = {}
        self._users_by_email: Dict[str, User] = {}
        self._seed_default_admin()

    def _seed_default_admin(self) -> None:
        settings = get_settings()
        admin_user = User(
            id="usr-admin-001",
            full_name=settings.seed_admin_name,
            email=settings.seed_admin_email.lower(),
            hashed_password=hash_password(settings.seed_admin_password),
            role=UserRole.ADMIN,
        )
        self._users_by_id[admin_user.id] = admin_user
        self._users_by_email[admin_user.email] = admin_user

    async def get_by_email(self, email: str) -> User | None:
        return self._users_by_email.get(email.strip().lower())

    async def get_by_id(self, user_id: str) -> User | None:
        return self._users_by_id.get(user_id)

    async def save(self, user: User) -> User:
        normalized_email = user.email.strip().lower()
        user.email = normalized_email
        self._users_by_id[user.id] = user
        self._users_by_email[normalized_email] = user
        return user


class InMemoryProductRepository:
    """In-memory ProductRepositoryPort implementation seeded with initial ERP items."""

    def __init__(self) -> None:
        self._products: Dict[str, Product] = {}
        self._movements: List[StockMovement] = []
        self._seed_initial_products()

    def _seed_initial_products(self) -> None:
        for item in build_seed_products():
            self._products[item.id] = item
        self._movements.extend(build_seed_movements())

    async def list_all(self, search: str | None = None) -> List[Product]:
        products = [p for p in self._products.values() if p.is_active]
        if search:
            term = search.strip().lower()
            products = [
                p for p in products if term in p.name.lower() or term in p.sku.lower()
            ]
        return products

    async def get_by_id(self, product_id: str) -> Product | None:
        return self._products.get(product_id)

    async def get_by_sku(self, sku: str) -> Product | None:
        normalized = sku.strip().upper()
        for product in self._products.values():
            if product.sku == normalized:
                return product
        return None

    async def save(self, product: Product) -> Product:
        self._products[product.id] = product
        return product

    async def record_movement(self, movement: StockMovement) -> StockMovement:
        self._movements.insert(0, movement)
        return movement

    async def list_movements(self, product_id: str | None = None) -> List[StockMovement]:
        if product_id is None:
            return list(self._movements)
        return [m for m in self._movements if m.product_id == product_id]
