from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from geoalchemy2 import Geometry
from datetime import datetime
from .connection import Base

class Neighborhood(Base):
    __tablename__ = "neighborhoods"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    city = Column(String, nullable=False)
    state = Column(String, nullable=False)
    country = Column(String, default="USA")
    latitude = Column(Numeric(10, 8), nullable=False)
    longitude = Column(Numeric(11, 8), nullable=False)
    geom = Column(Geometry("Point", srid=4326))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    scores = relationship("Score", back_populates="neighborhood", cascade="all, delete-orphan")

class Score(Base):
    __tablename__ = "scores"

    id = Column(Integer, primary_key=True, index=True)
    neighborhood_id = Column(Integer, ForeignKey("neighborhoods.id"), nullable=False)
    overall_score = Column(Numeric(3, 1), nullable=False)
    safety_score = Column(Numeric(3, 1), nullable=False)
    connectivity_score = Column(Numeric(3, 1), nullable=False)
    healthcare_score = Column(Numeric(3, 1), nullable=False)
    education_score = Column(Numeric(3, 1), nullable=False)
    environment_score = Column(Numeric(3, 1), nullable=False)
    infrastructure_score = Column(Numeric(3, 1), nullable=False)
    data_source = Column(String)
    last_updated = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)

    neighborhood = relationship("Neighborhood", back_populates="scores")
