from pydantic import BaseModel, Field
from typing import Optional, Union


class NeighborhoodBasic(BaseModel):
    """A neighborhood in search results."""
    id: Union[int, str]  # Support both int (legacy) and str (provider-prefixed)
    name: str
    city: str
    state: str
    latitude: float
    longitude: float
    formatted_address: Optional[str] = None  # New field for full address


class SearchResponse(BaseModel):
    """Response from /search endpoint."""
    query: str
    results: list[NeighborhoodBasic]
    count: int


class MetricScore(BaseModel):
    """Individual metric score for a neighborhood."""
    name: str
    score: int = Field(ge=0, le=100)
    description: str


class NeighborhoodResponse(BaseModel):
    """Full neighborhood data with score and metrics."""
    id: int
    name: str
    city: str
    state: str
    latitude: float
    longitude: float
    population: int
    area_sqmi: float
    overall_score: int = Field(ge=0, le=100)
    metrics: list[MetricScore]
