"""FastAPI routes for maps and neighborhood data."""

import json
from pathlib import Path
from fastapi import APIRouter, HTTPException, Query

from .models import SearchResponse, NeighborhoodResponse, NeighborhoodBasic, MetricScore
from .scoring import calculate_neighborhood_score
from .services.live_data import get_neighborhood_with_fallback, search_live


router = APIRouter(prefix="/api/maps", tags=["maps"])

# Load neighborhoods data
DATA_FILE = Path(__file__).parent / "data" / "neighborhoods.json"


def load_neighborhoods() -> dict:
    """Load neighborhoods from JSON file."""
    with open(DATA_FILE, "r") as f:
        return json.load(f)


@router.get("/search", response_model=SearchResponse)
def search_neighborhoods(q: str = Query(..., min_length=1), live: bool = Query(False)):
    """
    Search for neighborhoods by name or city.

    Query Parameters:
    - q: Search query (neighborhood or city name, case-insensitive)
    - live: If true, also search using live Nominatim geocoding for any city

    Returns:
    - List of matching neighborhoods (local + live if enabled)
    """
    data = load_neighborhoods()
    query_lower = q.lower()

    # First: search local mock data (fast path, always enabled)
    matches = [
        NeighborhoodBasic(**n)
        for n in data["neighborhoods"]
        if query_lower in n["name"].lower() or query_lower in n["city"].lower()
    ]

    # Second: if live=true and no local matches, try live geocoding
    if live and not matches:
        try:
            live_results = search_live(q)
            matches = [NeighborhoodBasic(**r) for r in live_results]
        except Exception as e:
            # Log but don't crash — just return local results
            import logging
            logger = logging.getLogger(__name__)
            logger.error(f"Live search error for '{q}': {e}")

    return SearchResponse(query=q, results=matches, count=len(matches))


@router.get("/neighborhood/{neighborhood_id}", response_model=NeighborhoodResponse)
def get_neighborhood(neighborhood_id: int, live: bool = Query(False)):
    """
    Get detailed neighborhood data with scores.

    Path Parameters:
    - neighborhood_id: The neighborhood ID

    Query Parameters:
    - live: If true, fetch real data from OpenStreetMap APIs; falls back to mock on error

    Returns:
    - Neighborhood data with overall score and 6 metric scores
    """
    data = load_neighborhoods()

    # Find neighborhood to get name, city, state
    neighborhood = None
    for n in data["neighborhoods"]:
        if n["id"] == neighborhood_id:
            neighborhood = n
            break

    if not neighborhood:
        raise HTTPException(status_code=404, detail="Neighborhood not found")

    # Fetch data (live or mock)
    if live:
        neighborhood_data = get_neighborhood_with_fallback(
            neighborhood_id,
            neighborhood["name"],
            neighborhood["city"],
            neighborhood["state"],
            use_live=True,
        )
        if not neighborhood_data:
            raise HTTPException(
                status_code=500,
                detail="Failed to fetch neighborhood data",
            )

        # If live data returned metrics, use them; otherwise calculate
        if "metrics" in neighborhood_data and neighborhood_data.get("live"):
            metrics = [
                MetricScore(
                    name=m["name"],
                    score=m["score"],
                    description=m["description"],
                )
                for m in neighborhood_data["metrics"]
            ]
            overall_score = neighborhood_data["overall_score"]
        else:
            # Mock data path
            overall_score, metrics = calculate_neighborhood_score(neighborhood_id)
    else:
        # Default behavior: use mock data and calculated scores
        overall_score, metrics = calculate_neighborhood_score(neighborhood_id)

    return NeighborhoodResponse(
        id=neighborhood["id"],
        name=neighborhood["name"],
        city=neighborhood["city"],
        state=neighborhood["state"],
        latitude=neighborhood["latitude"],
        longitude=neighborhood["longitude"],
        population=neighborhood["population"],
        area_sqmi=neighborhood["area_sqmi"],
        overall_score=overall_score,
        metrics=metrics,
    )
