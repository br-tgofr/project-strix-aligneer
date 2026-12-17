from __future__ import annotations

import logging
from datetime import datetime, timezone
from decimal import Decimal
from typing import Any, Dict, List, Optional

from pymongo import DESCENDING
from pymongo.database import Database

from adapters.persistence.seed_data import (
    build_seed_movements,
    build_seed_products,
)
from config.settings import get_settings
from domain.entities.product import Product
from domain.entities.stock_movement import MovementType, StockMovement
from domain.entities.user import User, UserRole
from security.password_hasher import hash_password

logger = logging.getLogger("adapters.persistence.mongodb_repositories")


class MongoUserRepository:
    """MongoDB implementation of UserRepositoryPort."""

    def __init__(self, database: Database) -> None:
        self._collection = database["users"]
        self._collection.create_index("email", unique=True)
        self._collection.create_index("id", unique=True)
        self._ensure_default_admin()

    def _ensure_default_admin(self) -> None:
        settings = get_settings()
        normalized_email = settings.seed_admin_email.strip().lower()
        existing = self._collection.find_one({"email": normalized_email})
        if existing is not None:
            return

        admin_user = User(
            id="usr-admin-001",
            full_name=settings.seed_admin_name,
            email=normalized_email,
            hashed_password=hash_password(settings.seed_admin_password),
            role=UserRole.ADMIN,
        )
        self._collection.insert_one(self._to_document(admin_user))
        logger.info("mongodb_seeded_default_admin email=%s", normalized_email)

    async def get_by_email(self, email: str) -> Optional[User]:
        doc = self._collection.find_one({"email": email.strip().lower()})
        return self._from_document(doc) if doc else None

    async def get_by_id(self, user_id: str) -> Optional[User]:
        doc = self._collection.find_one({"id": user_id})
        return self._from_document(doc) if doc else None

    async def save(self, user: User) -> User:
        user.email = user.email.strip().lower()
        self._collection.update_one(
            {"id": user.id},
            {"$set": self._to_document(user)},
            upsert=True,
        )
        return user

    @staticmethod
    def _to_document(user: User) -> Dict[str, Any]:
        return {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "hashed_password": user.hashed_password,
            "role": user.role.value,
            "is_active": user.is_active,
            "created_at": user.created_at,
        }

    @staticmethod
    def _from_document(doc: Dict[str, Any]) -> User:
        created_at = doc.get("created_at") or datetime.now(timezone.utc)
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
        return User(
            id=str(doc["id"]),
            full_name=str(doc["full_name"]),
            email=str(doc["email"]),
            hashed_password=str(doc["hashed_password"]),
            role=UserRole(doc["role"]),
            is_active=bool(doc.get("is_active", True)),
            created_at=created_at,
        )


class MongoProductRepository:
    """MongoDB implementation of ProductRepositoryPort."""

    def __init__(self, database: Database) -> None:
        self._products = database["products"]
        self._movements = database["stock_movements"]
        self._products.create_index("id", unique=True)
        self._products.create_index("sku", unique=True)
        self._movements.create_index([("created_at", DESCENDING)])
        self._seed_initial_products_if_empty()

    def _seed_initial_products_if_empty(self) -> None:
        if self._products.count_documents({}) > 0:
            return

        initial_items = build_seed_products()
        self._products.insert_many([self._product_to_doc(item) for item in initial_items])

        initial_movements = build_seed_movements()
        self._movements.insert_many(
            [self._movement_to_doc(mov) for mov in initial_movements]
        )
        logger.info(
            "mongodb_seeded_initial_data products=%s movements=%s",
            len(initial_items),
            len(initial_movements),
        )

    async def list_all(self, search: Optional[str] = None) -> List[Product]:
        query: Dict[str, Any] = {"is_active": True}
        if search:
            term = search.strip()
            query["$or"] = [
                {"name": {"$regex": term, "$options": "i"}},
                {"sku": {"$regex": term, "$options": "i"}},
            ]
        docs = self._products.find(query)
        return [self._product_from_doc(doc) for doc in docs]

    async def get_by_id(self, product_id: str) -> Optional[Product]:
        doc = self._products.find_one({"id": product_id})
        return self._product_from_doc(doc) if doc else None

    async def get_by_sku(self, sku: str) -> Optional[Product]:
        doc = self._products.find_one({"sku": sku.strip().upper()})
        return self._product_from_doc(doc) if doc else None

    async def save(self, product: Product) -> Product:
        self._products.update_one(
            {"id": product.id},
            {"$set": self._product_to_doc(product)},
            upsert=True,
        )
        return product

    async def record_movement(self, movement: StockMovement) -> StockMovement:
        self._movements.insert_one(self._movement_to_doc(movement))
        return movement

    async def list_movements(
        self, product_id: Optional[str] = None
    ) -> List[StockMovement]:
        query: Dict[str, Any] = {}
        if product_id is not None:
            query["product_id"] = product_id
        docs = self._movements.find(query).sort("created_at", DESCENDING)
        return [self._movement_from_doc(doc) for doc in docs]

    @staticmethod
    def _product_to_doc(product: Product) -> Dict[str, Any]:
        return {
            "id": product.id,
            "sku": product.sku,
            "name": product.name,
            "category_id": product.category_id,
            "unit_cost": str(product.unit_cost),
            "sale_price": str(product.sale_price),
            "current_quantity": product.current_quantity,
            "min_stock_level": product.min_stock_level,
            "supplier_id": product.supplier_id,
            "unit_of_measure": product.unit_of_measure,
            "is_active": product.is_active,
            "created_at": product.created_at,
            "updated_at": product.updated_at,
        }

    @staticmethod
    def _product_from_doc(doc: Dict[str, Any]) -> Product:
        created_at = doc.get("created_at") or datetime.now(timezone.utc)
        updated_at = doc.get("updated_at") or datetime.now(timezone.utc)
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
        if updated_at.tzinfo is None:
            updated_at = updated_at.replace(tzinfo=timezone.utc)
        return Product(
            id=str(doc["id"]),
            sku=str(doc["sku"]),
            name=str(doc["name"]),
            category_id=str(doc["category_id"]),
            unit_cost=Decimal(str(doc["unit_cost"])),
            sale_price=Decimal(str(doc["sale_price"])),
            current_quantity=int(doc["current_quantity"]),
            min_stock_level=int(doc["min_stock_level"]),
            supplier_id=doc.get("supplier_id"),
            unit_of_measure=str(doc.get("unit_of_measure", "UN")),
            is_active=bool(doc.get("is_active", True)),
            created_at=created_at,
            updated_at=updated_at,
        )

    @staticmethod
    def _movement_to_doc(movement: StockMovement) -> Dict[str, Any]:
        return {
            "id": movement.id,
            "product_id": movement.product_id,
            "movement_type": movement.movement_type.value,
            "quantity": movement.quantity,
            "reason": movement.reason,
            "performed_by": movement.performed_by,
            "reference_document": movement.reference_document,
            "created_at": movement.created_at,
        }

    @staticmethod
    def _movement_from_doc(doc: Dict[str, Any]) -> StockMovement:
        created_at = doc.get("created_at") or datetime.now(timezone.utc)
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
        return StockMovement(
            id=str(doc["id"]),
            product_id=str(doc["product_id"]),
            movement_type=MovementType(doc["movement_type"]),
            quantity=int(doc["quantity"]),
            reason=str(doc["reason"]),
            performed_by=str(doc["performed_by"]),
            reference_document=doc.get("reference_document"),
            created_at=created_at,
        )
