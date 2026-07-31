import sys
import os
import types

# Ensure the 'backend' package is resolvable even when run as a flat directory on Vercel
try:
    import backend
except ImportError:
    backend_module = types.ModuleType('backend')
    backend_module.__path__ = [os.path.dirname(os.path.abspath(__file__))]
    sys.modules['backend'] = backend_module

# Add the parent directory to sys.path just in case
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import logging
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from backend.routes import personalize, summary
from backend.maps import router as maps_router
from backend.providers.provider_registry import get_provider_registry
from backend.config import (
    APP_TITLE,
    APP_DESCRIPTION,
    APP_VERSION,
    LOG_LEVEL,
    CORS_ORIGINS,
    log_configuration
)

# Load environment variables from .env file
load_dotenv()

# Configure logging
logging.basicConfig(
    level=getattr(logging, LOG_LEVEL, logging.INFO),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("=" * 60)
    logger.info("LocalLens Backend Startup")
    logger.info("=" * 60)

    log_configuration()

    # Initialize database
    try:
        logger.info("Initializing database...")
        from backend.database.connection import engine, Base
        import backend.database.models as db_models
        Base.metadata.create_all(bind=engine)
        logger.info("✓ Database tables initialized")
    except Exception as e:
        logger.error(f"Database initialization failed: {e}", exc_info=True)

    try:
        logger.info("Initializing provider registry...")
        registry = get_provider_registry()
        logger.info(f"✓ Provider registry initialized with {len(registry.providers)} providers")

        health = registry.get_provider_health()
        for provider_name, available in health.items():
            status = "✓" if available else "✗"
            logger.info(f"  {status} {provider_name}")
    except Exception as e:
        logger.error(f"Provider initialization failed: {e}", exc_info=True)

    logger.info("LocalLens backend ready!")
    logger.info("=" * 60)

    yield

    # Shutdown
    logger.info("LocalLens backend shutting down...")


app = FastAPI(
    title=APP_TITLE,
    description=APP_DESCRIPTION,
    version=APP_VERSION,
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS + ["*"],  # Include wildcard for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class StripPrefixMiddleware:
    def __init__(self, app, prefix: str):
        self.app = app
        self.prefix = prefix

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            path = scope.get("path", "")
            if path.startswith(self.prefix):
                scope["path"] = path[len(self.prefix):]
                if "raw_path" in scope:
                    scope["raw_path"] = scope["raw_path"][len(self.prefix.encode()):]
        await self.app(scope, receive, send)

app.add_middleware(StripPrefixMiddleware, prefix="/api/backend")

# Register routes
logger.info("Registering routers...")
app.include_router(maps_router, tags=["maps"])
app.include_router(personalize.router, tags=["personalization"])
app.include_router(summary.router, tags=["summary"])


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
