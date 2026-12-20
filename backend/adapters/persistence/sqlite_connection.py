from __future__ import annotations

import logging
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path
from typing import Optional

from sqlalchemy import Boolean, DateTime, Integer, String, create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

from config.settings import BASE_DIR, get_settings

logger = logging.getLogger("adapters.persistence.sqlite_connection")


class Base(DeclarativeBase):
    """SQLAlchemy declarative base for local SQLite ERP tables."""


class UserOrm(Base):
    """SQLite ORM model for ERP users."""

    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    full_name: Mapped[str] = mapped_column(String(180), nullable=False)
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(32), nullable=False, default="operator")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )


class ProductOrm(Base):
    """SQLite ORM model for inventory products."""

    __tablename__ = "products"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    sku: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    category_id: Mapped[str] = mapped_column(String(64), nullable=False)
    unit_cost: Mapped[str] = mapped_column(String(32), nullable=False)
    sale_price: Mapped[str] = mapped_column(String(32), nullable=False)
    current_quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    min_stock_level: Mapped[int] = mapped_column(Integer, nullable=False, default=5)
    supplier_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    unit_of_measure: Mapped[str] = mapped_column(String(16), nullable=False, default="UN")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )


class StockMovementOrm(Base):
    """SQLite ORM model for stock movements."""

    __tablename__ = "stock_movements"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    product_id: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    movement_type: Mapped[str] = mapped_column(String(8), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    reason: Mapped[str] = mapped_column(String(255), nullable=False)
    performed_by: Mapped[str] = mapped_column(String(64), nullable=False)
    reference_document: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        index=True,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )


class SupplierOrm(Base):
    """SQLite ORM model for suppliers."""

    __tablename__ = "suppliers"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    company_name: Mapped[str] = mapped_column(String(180), nullable=False)
    tax_id: Mapped[str] = mapped_column(String(32), nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    contact_email: Mapped[Optional[str]] = mapped_column(String(254), nullable=True)
    lead_time_days: Mapped[int] = mapped_column(Integer, nullable=False, default=5)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )


def _normalize_sqlite_url(raw_url: str) -> str:
    """Convert async sqlite URLs to sync sqlite URLs and anchor relative paths to backend/."""
    url = raw_url.strip()
    if url.startswith("sqlite+aiosqlite:///"):
        url = "sqlite:///" + url[len("sqlite+aiosqlite:///"):]
    if url.startswith("sqlite:///./"):
        rel_path = url[len("sqlite:///./"):]
        abs_path = Path(BASE_DIR / rel_path).resolve()
        url = f"sqlite:///{abs_path}"
    return url


@lru_cache(maxsize=1)
def get_sqlite_engine() -> Engine:
    """Return cached SQLite SQLAlchemy engine and ensure tables exist."""
    settings = get_settings()
    db_url = _normalize_sqlite_url(settings.database_url)
    engine = create_engine(
        db_url,
        connect_args={"check_same_thread": False},
        future=True,
    )
    Base.metadata.create_all(bind=engine)
    logger.info("sqlite_engine_initialized url=%s", db_url)
    return engine


@lru_cache(maxsize=1)
def get_sqlite_session_factory() -> sessionmaker[Session]:
    """Return SQLAlchemy sessionmaker bound to the SQLite engine."""
    engine = get_sqlite_engine()
    return sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)
