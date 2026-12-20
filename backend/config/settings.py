from __future__ import annotations

import logging
import secrets
from functools import lru_cache
from pathlib import Path
from typing import List, Union

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict
from typing_extensions import Annotated

BASE_DIR = Path(__file__).resolve().parent.parent


class AppSettings(BaseSettings):
    """Application settings loaded from environment variables and .env.local."""

    app_name: str = "ERP Stock Management API"
    app_version: str = "0.1.0"
    environment: str = "development"
    debug: bool = False
    api_prefix: str = "/api/v1"
    log_level: str = "INFO"

    cors_origins: Annotated[List[str], NoDecode] = [
        "http://localhost:8081",
        "http://localhost:19006",
        "http://localhost:3000",
    ]

    db_backend: str = "sqlite"
    database_url: str = "sqlite:///./erp_stock.db"
    mongodb_username: str = ""
    mongodb_password: str = ""
    mongodb_uri: str = ""
    mongodb_db_name: str = "strix_erp"
    mongodb_auth_source: str = ""
    mongodb_auth_mechanism: str = ""

    jwt_secret_key: str = Field(default_factory=lambda: secrets.token_urlsafe(32))
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 60

    seed_admin_email: str = "admin@erpestoque.local"
    seed_admin_password: str = ""
    seed_admin_name: str = "Administrador ERP"

    model_config = SettingsConfigDict(
        env_file=(
            str(BASE_DIR.parent / ".env"),
            str(BASE_DIR.parent / ".env.local"),
            str(BASE_DIR.parent / "frontend" / ".env.local"),
            str(BASE_DIR / ".env"),
            str(BASE_DIR / ".env.local"),
        ),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: Union[str, List[str]]) -> List[str]:
        """Support comma-separated CORS origins in environment variables."""
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value


@lru_cache(maxsize=1)
def get_settings() -> AppSettings:
    """Return cached application settings instance."""
    return AppSettings()
