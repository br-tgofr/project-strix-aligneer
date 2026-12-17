from __future__ import annotations

import argparse
import logging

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
from config.logging_config import configure_logging

logger = logging.getLogger("seed_db")


def run_seed(reset: bool = False) -> None:
    """Populate MongoDB collections with a realistic batch of ERP data."""
    configure_logging("INFO")
    database = get_mongodb_database()
    if database is None:
        raise RuntimeError(
            "MONGODB_URI is not configured in .env.local. Configure it before running seed_db.py."
        )

    if reset:
        logger.info("resetting_collections products stock_movements suppliers")
        database["products"].delete_many({})
        database["stock_movements"].delete_many({})
        database["suppliers"].delete_many({})

    # Ensure admin user & indexes exist
    MongoUserRepository(database=database)

    products_col = database["products"]
    movements_col = database["stock_movements"]
    suppliers_col = database["suppliers"]

    seed_products = build_seed_products()
    inserted_products = 0
    for item in seed_products:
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
        "seed_completed products_inserted=%s movements_inserted=%s suppliers_inserted=%s",
        inserted_products,
        inserted_movements,
        inserted_suppliers,
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Seed MongoDB with ERP sample data.")
    parser.add_argument(
        "--reset",
        action="store_true",
        help="Clear existing products, stock_movements, and suppliers before seeding.",
    )
    args = parser.parse_args()
    run_seed(reset=args.reset)
