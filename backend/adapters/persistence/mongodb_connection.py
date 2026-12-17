from __future__ import annotations

import logging
from functools import lru_cache
from typing import Optional
from urllib.parse import quote_plus, urlencode, urlparse, urlunparse

from pymongo import MongoClient
from pymongo.database import Database

from config.settings import AppSettings, get_settings

logger = logging.getLogger("adapters.persistence.mongodb_connection")


def build_mongodb_uri(settings: AppSettings) -> str:
    """Build a properly escaped MongoDB connection URI from environment settings."""
    raw_uri = settings.mongodb_uri.strip()
    if not raw_uri:
        raise ValueError("MONGODB_URI is not configured.")

    escaped_user = quote_plus(settings.mongodb_username.strip()) if settings.mongodb_username else ""
    escaped_pass = quote_plus(settings.mongodb_password) if settings.mongodb_password else ""

    if "://" not in raw_uri:
        raw_uri = f"mongodb+srv://{raw_uri}/"

    if "<db_password>" in raw_uri and escaped_pass:
        raw_uri = raw_uri.replace("<db_password>", escaped_pass)

    parsed = urlparse(raw_uri)
    netloc = parsed.netloc

    if "@" not in netloc and escaped_user and escaped_pass:
        netloc = f"{escaped_user}:{escaped_pass}@{netloc}"
    elif "@" in netloc and escaped_user and escaped_pass:
        _, host_part = netloc.rsplit("@", 1)
        netloc = f"{escaped_user}:{escaped_pass}@{host_part}"

    query_params = []
    if parsed.query:
        query_params.append(parsed.query)

    extra_params = {}
    if settings.mongodb_auth_source and "authSource=" not in parsed.query:
        extra_params["authSource"] = settings.mongodb_auth_source.strip()
    if settings.mongodb_auth_mechanism and "authMechanism=" not in parsed.query:
        extra_params["authMechanism"] = settings.mongodb_auth_mechanism.strip()

    if extra_params:
        query_params.append(urlencode(extra_params))

    final_query = "&".join(query_params)
    path = parsed.path or "/"

    return urlunparse((parsed.scheme, netloc, path, parsed.params, final_query, parsed.fragment))


@lru_cache(maxsize=1)
def get_mongodb_client() -> Optional[MongoClient]:
    """Return a cached MongoClient when MONGODB_URI is configured, else None."""
    settings = get_settings()
    if not settings.mongodb_uri.strip():
        return None

    uri = build_mongodb_uri(settings)
    client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    logger.info("mongodb_client_initialized db_name=%s", settings.mongodb_db_name)
    return client


def get_mongodb_database() -> Optional[Database]:
    """Return the configured MongoDB Database instance, or None if disabled."""
    client = get_mongodb_client()
    if client is None:
        return None
    settings = get_settings()
    return client[settings.mongodb_db_name]
