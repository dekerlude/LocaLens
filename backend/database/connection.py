from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.pool import NullPool
import os
import logging
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@localhost:5432/locallens")

# Try to initialize PostgreSQL
try:
    engine = create_engine(
        DATABASE_URL,
        poolclass=NullPool,
        echo=False,
    )
    # Test connection
    with engine.connect() as conn:
        logger.info("✓ Connected to PostgreSQL database")
except Exception as e:
    logger.warning(f"PostgreSQL connection failed ({e}). Falling back to SQLite...")
    # SQLite fallback
    if os.getenv("VERCEL"):
        sqlite_path = "/tmp/locallens.db"
    else:
        sqlite_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "locallens.db")
        sqlite_path = sqlite_path.replace("\\", "/")
    DATABASE_URL = f"sqlite:///{sqlite_path}"
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
        echo=False
    )
    logger.info(f"✓ Local SQLite database initialized at {DATABASE_URL}")

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
