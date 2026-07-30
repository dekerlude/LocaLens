"""Configuration for LocalLens backend."""

import os
from typing import Dict

# Environment variables with defaults
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://localhost:5432/locallens"
)

# Provider configuration
PROVIDERS_ENABLED = {
    "google_geocoding": bool(GOOGLE_API_KEY),  # Enabled if API key present
    "openstreetmap": True,  # Always enabled (free)
}

PROVIDER_PRIORITY = {
    "google_geocoding": 10,  # Higher priority (more accurate)
    "openstreetmap": 20,     # Lower priority (free fallback)
}

# Search configuration
SEARCH_RESULT_LIMIT = 10
SEARCH_TIMEOUT_SECONDS = 10
MIN_SEARCH_QUERY_LENGTH = 2

# Cache configuration
ENABLE_CACHING = os.getenv("ENABLE_CACHING", "true").lower() == "true"
CACHE_TTL_HOURS = int(os.getenv("CACHE_TTL_HOURS", "24"))
CACHE_MAX_RESULTS = 100

# Feature flags
ENABLE_LIVE_DATA = os.getenv("ENABLE_LIVE_DATA", "true").lower() == "true"
ENABLE_PROVIDER_FALLBACK = os.getenv(
    "ENABLE_PROVIDER_FALLBACK",
    "true"
).lower() == "true"

# Logging
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")

# API configuration
CORS_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:8080",
    "http://127.0.0.1:3000",
]

# Database configuration
DB_ECHO = os.getenv("DB_ECHO", "false").lower() == "true"
DB_POOL_SIZE = int(os.getenv("DB_POOL_SIZE", "10"))
DB_MAX_OVERFLOW = int(os.getenv("DB_MAX_OVERFLOW", "20"))

# Frontend configuration
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")

# Application metadata
APP_TITLE = "LocalLens API"
APP_DESCRIPTION = "Neighborhood Intelligence Platform - Nationwide Coverage"
APP_VERSION = "2.0.0"


def log_configuration() -> None:
    """Log startup configuration (secrets redacted)."""
    import logging
    logger = logging.getLogger(__name__)

    logger.info("=" * 60)
    logger.info("LocalLens Backend Configuration")
    logger.info("=" * 60)
    logger.info(f"Version: {APP_VERSION}")
    logger.info(f"Log Level: {LOG_LEVEL}")
    logger.info(f"Database: {DATABASE_URL.split('@')[1] if '@' in DATABASE_URL else 'default'}")
    logger.info(f"Caching Enabled: {ENABLE_CACHING}")
    logger.info(f"Live Data Enabled: {ENABLE_LIVE_DATA}")
    logger.info("=" * 60)
    logger.info("Providers:")
    for name, enabled in PROVIDERS_ENABLED.items():
        status = "✓ Enabled" if enabled else "✗ Disabled"
        priority = PROVIDER_PRIORITY.get(name, "N/A")
        logger.info(f"  - {name}: {status} (priority {priority})")
    logger.info("=" * 60)
