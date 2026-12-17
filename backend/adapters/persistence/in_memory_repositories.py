from __future__ import annotations

import uuid
from decimal import Decimal
from typing import Dict, List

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
        initial_items = [
            Product(
                id="prd-001",
                sku="ELC-MON-27",
                name="Monitor Profissional 27\" 4K IPS",
                category_id="Eletrônicos",
                unit_cost=Decimal("1450.00"),
                sale_price=Decimal("2199.90"),
                current_quantity=42,
                min_stock_level=10,
                unit_of_measure="UN",
            ),
            Product(
                id="prd-002",
                sku="PER-TEC-MEC",
                name="Teclado Mecânico Sem Fio ABNT2",
                category_id="Periféricos",
                unit_cost=Decimal("280.00"),
                sale_price=Decimal("449.90"),
                current_quantity=8,
                min_stock_level=15,
                unit_of_measure="UN",
            ),
            Product(
                id="prd-003",
                sku="CAB-USB-C2M",
                name="Cabo USB-C Blindado 2m 100W",
                category_id="Acessórios",
                unit_cost=Decimal("24.50"),
                sale_price=Decimal("59.90"),
                current_quantity=180,
                min_stock_level=40,
                unit_of_measure="UN",
            ),
            Product(
                id="prd-004",
                sku="MOB-CAD-ERG",
                name="Cadeira Ergonômica Mesh Pro",
                category_id="Mobiliário",
                unit_cost=Decimal("890.00"),
                sale_price=Decimal("1490.00"),
                current_quantity=4,
                min_stock_level=6,
                unit_of_measure="UN",
            ),
        ]
        for item in initial_items:
            self._products[item.id] = item

        self._movements.append(
            StockMovement(
                id=str(uuid.uuid4()),
                product_id="prd-001",
                movement_type=MovementType.IN,
                quantity=42,
                reason="Initial inventory balance",
                performed_by="usr-admin-001",
                reference_document="NF-0001",
            )
        )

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
