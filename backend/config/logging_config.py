from __future__ import annotations

import logging
import sys

from middleware.correlation_id_middleware import get_correlation_id


class CorrelationIdLogFilter(logging.Filter):
    """Injects the current request correlation_id into every log record."""

    def filter(self, record: logging.LogRecord) -> bool:
        record.correlation_id = get_correlation_id() or "-"
        return True


def configure_logging(log_level: str = "INFO") -> None:
    """Configure structured root logging with correlation_id propagation."""
    root_logger = logging.getLogger()
    root_logger.setLevel(log_level.upper())

    # Clear existing handlers to avoid duplicate logs on reload
    root_logger.handlers.clear()

    handler = logging.StreamHandler(sys.stdout)
    handler.addFilter(CorrelationIdLogFilter())

    formatter = logging.Formatter(
        fmt="%(asctime)s | %(levelname)-8s | correlation_id=%(correlation_id)s | %(name)s | %(message)s",
        datefmt="%Y-%m-%dT%H:%M:%S%z",
    )
    handler.setFormatter(formatter)
    root_logger.addHandler(handler)
