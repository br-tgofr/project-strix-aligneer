from __future__ import annotations

import argparse
import logging
from typing import Optional

from adapters.persistence.mongodb_connection import get_mongodb_database
from adapters.persistence.mongodb_repositories import (
    MongoProductRepository,
    MongoUserRepository,
)
from adapters.persistence.seed_data import (
    build_seed_movements,
    build_seed_products,
    build_seed_suppliers,
)
from adapters.persistence.sqlite_connection import (
    ProductOrm,
    StockMovementOrm,
    SupplierOrm,
    get_sqlite_session_factory,
)
from adapters.persistence.sqlite_repositories import (
    SQLiteProductRepository,
    SQLiteUserRepository,
)
from config.logging_config import configure_logging
from config.settings import get_settings

logger = logging.getLogger("seed_db")


def _seed_sqlite(reset: bool) -> None:
    session_factory = get_sqlite_session_factory()
    if reset:
        logger.info("sqlite_resetting_collections products stock_movements suppliers")
        with session_factory() as session:
            session.query(StockMovementOrm).delete()
            session.query(ProductOrm).delete()
            session.query(SupplierOrm).delete()
            session.commit()

    SQLiteUserRepository(session_factory=session_factory)
    SQLiteProductRepository(session_factory=session_factory)
    logger.info("sqlite_seed_completed")


def _seed_mongodb(reset: bool) -> None:
    database = get_mongodb_database()
    if database is None:
        raise RuntimeError(
            "MONGODB_URI is not configured in .env.local. Configure it before running MongoDB seed."
        )

    if reset:
        logger.info("mongodb_resetting_collections products stock_movements suppliers")
        database["products"].delete_many({})
        database["stock_movements"].delete_many({})
        database["suppliers"].delete_many({})

    MongoUserRepository(database=database)

    products_col = database["products"]
    movements_col = database["stock_movements"]
    suppliers_col = database["suppliers"]

    inserted_products = 0
    for item in build_seed_products():
        result = products_col.update_one(
            {"sku": item.sku},
            {"$setOnInsert": MongoProductRepository._product_to_doc(item)},
            upsert=True,
        )
        if result.upserted_id is not None:
            inserted_products += 1

    inserted_movements = 0
    if movements_col.count_documents({}) == 0 or reset:
        seed_movements = build_seed_movements()
        movements_col.insert_many(
            [MongoProductRepository._movement_to_doc(m) for m in seed_movements]
        )
        inserted_movements = len(seed_movements)

    inserted_suppliers = 0
    for sup in build_seed_suppliers():
        result = suppliers_col.update_one(
            {"id": sup["id"]},
            {"$setOnInsert": sup},
            upsert=True,
        )
        if result.upserted_id is not None:
            inserted_suppliers += 1

    logger.info(
        "mongodb_seed_completed products_inserted=%s movements_inserted=%s suppliers_inserted=%s",
        inserted_products,
        inserted_movements,
        inserted_suppliers,
    )


def run_seed(reset: bool = False, backend: Optional[str] = None) -> None:
    """Populate the selected database backend with sample ERP data."""
    configure_logging("INFO")
    target_backend = (backend or get_settings().db_backend).strip().lower()
    if target_backend == "mongodb":
        _seed_mongodb(reset=reset)
    else:
        _seed_sqlite(reset=reset)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Seed database with ERP sample data.")
    parser.add_argument(
        "--reset",
        action="store_true",
        help="Clear existing products, stock_movements, and suppliers before seeding.",
    )
    parser.add_argument(
        "--backend",
        choices=["sqlite", "mongodb"],
        default=None,
        help="Target database backend (defaults to DB_BACKEND setting).",
    )
    args = parser.parse_args()
    run_seed(reset=args.reset, backend=args.backend)
