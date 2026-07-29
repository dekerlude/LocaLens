from pydantic import BaseModel, Field


class NeighborhoodBasic(BaseModel):
    """A neighborhood in search results."""
    id: int
    name: str
    city: str
    state: str
    latitude: float
    longitude: float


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
