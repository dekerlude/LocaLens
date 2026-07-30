"""SQLAlchemy database models for LocalLens."""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, Boolean
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()


class Neighborhood(Base):
    """Neighborhood data model."""
    __tablename__ = "neighborhoods"

    id = Column(Integer, primary_key=True, index=True)
    osm_id = Column(String(50), unique=True, nullable=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    city = Column(String(255), nullable=False, index=True)
    state = Column(String(255), nullable=False, index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    population = Column(Integer, nullable=True)
    area_sqmi = Column(Float, nullable=True)
    data_source = Column(String(50), default="osm")
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class NeighborhoodScore(Base):
    """Calculated scores for neighborhoods."""
    __tablename__ = "neighborhood_scores"

    id = Column(Integer, primary_key=True, index=True)
    neighborhood_id = Column(Integer, nullable=False, index=True)
    overall_score = Column(Integer, nullable=False)
    metrics = Column(JSON, nullable=False)
    scoring_method = Column(String(50), default="amenities")
    expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class AmenitiesCache(Base):
    """Cached nearby amenities."""
    __tablename__ = "amenities_cache"

    id = Column(Integer, primary_key=True, index=True)
    neighborhood_id = Column(Integer, nullable=False, index=True)
    amenities = Column(JSON, nullable=False)
    data_source = Column(String(50), default="osm")
    search_radius_km = Column(Float, default=2.0)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class SearchQuery(Base):
    """Search query history."""
    __tablename__ = "search_queries"

    id = Column(Integer, primary_key=True, index=True)
    query = Column(String(255), nullable=False, index=True)
    results_count = Column(Integer, nullable=False)
    top_result_id = Column(Integer, nullable=True)
    top_result_name = Column(String(255), nullable=True)
    data_source = Column(String(50))
    response_time_ms = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class ApiCache(Base):
    """API response cache."""
    __tablename__ = "api_cache"

    id = Column(Integer, primary_key=True, index=True)
    provider = Column(String(50), nullable=False, index=True)
    cache_key = Column(String(500), nullable=False, unique=True, index=True)
    response_data = Column(JSON, nullable=False)
    expires_at = Column(DateTime, nullable=False, index=True)
    hit_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    accessed_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
