from __future__ import annotations

import logging
from datetime import datetime, timezone
from decimal import Decimal
from typing import List, Optional

from sqlalchemy import desc, or_, select
from sqlalchemy.orm import Session, sessionmaker

from adapters.persistence.seed_data import (
    build_seed_movements,
    build_seed_products,
    build_seed_suppliers,
)
from adapters.persistence.sqlite_connection import (
    ProductOrm,
    StockMovementOrm,
    SupplierOrm,
    UserOrm,
)
from config.settings import get_settings
from domain.entities.product import Product
from domain.entities.stock_movement import MovementType, StockMovement
from domain.entities.user import User, UserRole
from security.password_hasher import hash_password

logger = logging.getLogger("adapters.persistence.sqlite_repositories")


def _ensure_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt


class SQLiteUserRepository:
    """SQLite (SQLAlchemy) implementation of UserRepositoryPort."""

    def __init__(self, session_factory: sessionmaker[Session]) -> None:
        self._session_factory = session_factory
        self._ensure_default_admin()

    def _ensure_default_admin(self) -> None:
        settings = get_settings()
        if not settings.seed_admin_password:
            return

        normalized_email = settings.seed_admin_email.strip().lower()
        with self._session_factory() as session:
            existing = session.scalar(
                select(UserOrm).where(UserOrm.email == normalized_email)
            )
            if existing is not None:
                return

            admin = UserOrm(
                id="usr-admin-001",
                full_name=settings.seed_admin_name,
                email=normalized_email,
                hashed_password=hash_password(settings.seed_admin_password),
                role=UserRole.ADMIN.value,
                is_active=True,
                created_at=datetime.now(timezone.utc),
            )
            session.add(admin)
            session.commit()
            logger.info("sqlite_seeded_default_admin email=%s", normalized_email)

    async def get_by_email(self, email: str) -> Optional[User]:
        normalized = email.strip().lower()
        with self._session_factory() as session:
            row = session.scalar(select(UserOrm).where(UserOrm.email == normalized))
            return self._to_entity(row) if row is not None else None

    async def get_by_id(self, user_id: str) -> Optional[User]:
        with self._session_factory() as session:
            row = session.get(UserOrm, user_id)
            return self._to_entity(row) if row is not None else None

    async def save(self, user: User) -> User:
        user.email = user.email.strip().lower()
        with self._session_factory() as session:
            row = session.get(UserOrm, user.id)
            if row is None:
                row = UserOrm(
                    id=user.id,
                    full_name=user.full_name,
                    email=user.email,
                    hashed_password=user.hashed_password,
                    role=user.role.value,
                    is_active=user.is_active,
                    created_at=user.created_at,
                )
                session.add(row)
            else:
                row.full_name = user.full_name
                row.email = user.email
                row.hashed_password = user.hashed_password
                row.role = user.role.value
                row.is_active = user.is_active
            session.commit()
        return user

    @staticmethod
    def _to_entity(row: UserOrm) -> User:
        return User(
            id=row.id,
            full_name=row.full_name,
            email=row.email,
            hashed_password=row.hashed_password,
            role=UserRole(row.role),
            is_active=row.is_active,
            created_at=_ensure_utc(row.created_at),
        )


class SQLiteProductRepository:
    """SQLite (SQLAlchemy) implementation of ProductRepositoryPort."""

    def __init__(self, session_factory: sessionmaker[Session]) -> None:
        self._session_factory = session_factory
        self._seed_initial_data_if_empty()

    def _seed_initial_data_if_empty(self) -> None:
        with self._session_factory() as session:
            existing_product = session.scalar(select(ProductOrm.id).limit(1))
            if existing_product is not None:
                return

            products = build_seed_products()
            for item in products:
                session.add(
                    ProductOrm(
                        id=item.id,
                        sku=item.sku,
                        name=item.name,
                        category_id=item.category_id,
                        unit_cost=str(item.unit_cost),
                        sale_price=str(item.sale_price),
                        current_quantity=item.current_quantity,
                        min_stock_level=item.min_stock_level,
                        supplier_id=item.supplier_id,
                        unit_of_measure=item.unit_of_measure,
                        is_active=item.is_active,
                        created_at=item.created_at,
                        updated_at=item.updated_at,
                    )
                )

            movements = build_seed_movements()
            for mov in movements:
                session.add(
                    StockMovementOrm(
                        id=mov.id,
                        product_id=mov.product_id,
                        movement_type=mov.movement_type.value,
                        quantity=mov.quantity,
                        reason=mov.reason,
                        performed_by=mov.performed_by,
                        reference_document=mov.reference_document,
                        created_at=mov.created_at,
                    )
                )

            suppliers = build_seed_suppliers()
            for sup in suppliers:
                existing_sup = session.get(SupplierOrm, sup["id"])
                if existing_sup is None:
                    session.add(
                        SupplierOrm(
                            id=sup["id"],
                            company_name=sup["company_name"],
                            tax_id=sup["tax_id"],
                            category=sup["category"],
                            contact_email=sup["contact_email"],
                            lead_time_days=sup["lead_time_days"],
                            is_active=sup["is_active"],
                            created_at=sup["created_at"],
                        )
                    )

            session.commit()
            logger.info(
                "sqlite_seeded_initial_data products=%s movements=%s suppliers=%s",
                len(products),
                len(movements),
                len(suppliers),
            )

    async def list_all(self, search: Optional[str] = None) -> List[Product]:
        with self._session_factory() as session:
            stmt = select(ProductOrm).where(ProductOrm.is_active.is_(True))
            if search:
                term = f"%{search.strip()}%"
                stmt = stmt.where(
                    or_(
                        ProductOrm.name.ilike(term),
                        ProductOrm.sku.ilike(term),
                    )
                )
            rows = session.scalars(stmt).all()
            return [self._product_to_entity(row) for row in rows]

    async def get_by_id(self, product_id: str) -> Optional[Product]:
        with self._session_factory() as session:
            row = session.get(ProductOrm, product_id)
            return self._product_to_entity(row) if row is not None else None

    async def get_by_sku(self, sku: str) -> Optional[Product]:
        normalized = sku.strip().upper()
        with self._session_factory() as session:
            row = session.scalar(select(ProductOrm).where(ProductOrm.sku == normalized))
            return self._product_to_entity(row) if row is not None else None

    async def save(self, product: Product) -> Product:
        with self._session_factory() as session:
            row = session.get(ProductOrm, product.id)
            if row is None:
                row = ProductOrm(
                    id=product.id,
                    sku=product.sku,
                    name=product.name,
                    category_id=product.category_id,
                    unit_cost=str(product.unit_cost),
                    sale_price=str(product.sale_price),
                    current_quantity=product.current_quantity,
                    min_stock_level=product.min_stock_level,
                    supplier_id=product.supplier_id,
                    unit_of_measure=product.unit_of_measure,
                    is_active=product.is_active,
                    created_at=product.created_at,
                    updated_at=product.updated_at,
                )
                session.add(row)
            else:
                row.sku = product.sku
                row.name = product.name
                row.category_id = product.category_id
                row.unit_cost = str(product.unit_cost)
                row.sale_price = str(product.sale_price)
                row.current_quantity = product.current_quantity
                row.min_stock_level = product.min_stock_level
                row.supplier_id = product.supplier_id
                row.unit_of_measure = product.unit_of_measure
                row.is_active = product.is_active
                row.updated_at = product.updated_at
            session.commit()
        return product

    async def record_movement(self, movement: StockMovement) -> StockMovement:
        with self._session_factory() as session:
            row = StockMovementOrm(
                id=movement.id,
                product_id=movement.product_id,
                movement_type=movement.movement_type.value,
                quantity=movement.quantity,
                reason=movement.reason,
                performed_by=movement.performed_by,
                reference_document=movement.reference_document,
                created_at=movement.created_at,
            )
            session.add(row)
            session.commit()
        return movement

    async def list_movements(
        self, product_id: Optional[str] = None
    ) -> List[StockMovement]:
        with self._session_factory() as session:
            stmt = select(StockMovementOrm).order_by(desc(StockMovementOrm.created_at))
            if product_id is not None:
                stmt = stmt.where(StockMovementOrm.product_id == product_id)
            rows = session.scalars(stmt).all()
            return [self._movement_to_entity(row) for row in rows]

    @staticmethod
    def _product_to_entity(row: ProductOrm) -> Product:
        return Product(
            id=row.id,
            sku=row.sku,
            name=row.name,
            category_id=row.category_id,
            unit_cost=Decimal(row.unit_cost),
            sale_price=Decimal(row.sale_price),
            current_quantity=row.current_quantity,
            min_stock_level=row.min_stock_level,
            supplier_id=row.supplier_id,
            unit_of_measure=row.unit_of_measure,
            is_active=row.is_active,
            created_at=_ensure_utc(row.created_at),
            updated_at=_ensure_utc(row.updated_at),
        )

    @staticmethod
    def _movement_to_entity(row: StockMovementOrm) -> StockMovement:
        return StockMovement(
            id=row.id,
            product_id=row.product_id,
            movement_type=MovementType(row.movement_type),
            quantity=row.quantity,
            reason=row.reason,
            performed_by=row.performed_by,
            reference_document=row.reference_document,
            created_at=_ensure_utc(row.created_at),
        )
