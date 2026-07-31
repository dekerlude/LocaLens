import logging
from datetime import datetime, timedelta
from typing import Optional, Any
from backend.database.connection import SessionLocal
from backend.database.models import ApiCache

logger = logging.getLogger(__name__)

def get_cached_data(cache_key: str) -> Optional[Any]:
    """Look up cached response in database."""
    db = SessionLocal()
    try:
        cache_item = db.query(ApiCache).filter(
            ApiCache.cache_key == cache_key,
            ApiCache.expires_at > datetime.utcnow()
        ).first()
        if cache_item:
            cache_item.hit_count += 1
            cache_item.accessed_at = datetime.utcnow()
            db.commit()
            logger.info(f"Cache HIT for key: {cache_key}")
            return cache_item.response_data
    except Exception as e:
        logger.warning(f"Cache lookup failed: {e}")
    finally:
        db.close()
    return None

def set_cached_data(provider: str, cache_key: str, data: Any, ttl_seconds: int = 86400) -> None:
    """Save response to caching database with a TTL in seconds."""
    db = SessionLocal()
    try:
        # Delete old key if exists
        db.query(ApiCache).filter(ApiCache.cache_key == cache_key).delete()
        
        expires_at = datetime.utcnow() + timedelta(seconds=ttl_seconds)
        cache_item = ApiCache(
            provider=provider,
            cache_key=cache_key,
            response_data=data,
            expires_at=expires_at
        )
        db.add(cache_item)
        db.commit()
        logger.info(f"Cache WRITE for key: {cache_key} (expires in {ttl_seconds}s)")
    except Exception as e:
        logger.warning(f"Cache write failed: {e}")
        db.rollback()
    finally:
        db.close()
