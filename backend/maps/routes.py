"""FastAPI routes for maps and neighborhood data."""

import json
import logging
from pathlib import Path
from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from datetime import datetime, timedelta

from .models import SearchResponse, NeighborhoodResponse, NeighborhoodBasic, MetricScore
from .scoring import calculate_neighborhood_score
from .services.live_data import get_neighborhood_with_fallback, search_live
from ..providers.provider_registry import get_provider_registry
from backend.database.connection import SessionLocal
from backend.database.models import ApiCache


router = APIRouter(prefix="/api/maps", tags=["maps"])
logger = logging.getLogger(__name__)

# Load neighborhoods data (fallback for backward compatibility)
DATA_FILE = Path(__file__).parent / "data" / "neighborhoods.json"


def get_cached_response(cache_key: str) -> dict | None:
    """Look up cached response in SQLite/Postgres db."""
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


def set_cached_response(provider: str, cache_key: str, response_data: dict, ttl_hours: int = 24) -> None:
    """Save response to caching db."""
    db = SessionLocal()
    try:
        # Delete old key if exists
        db.query(ApiCache).filter(ApiCache.cache_key == cache_key).delete()
        
        expires_at = datetime.utcnow() + timedelta(hours=ttl_hours)
        cache_item = ApiCache(
            provider=provider,
            cache_key=cache_key,
            response_data=response_data,
            expires_at=expires_at
        )
        db.add(cache_item)
        db.commit()
        logger.info(f"Cache WRITE for key: {cache_key} (expires in {ttl_hours}h)")
    except Exception as e:
        logger.warning(f"Cache write failed: {e}")
        db.rollback()
    finally:
        db.close()


def load_neighborhoods() -> dict:
    """Load neighborhoods from JSON file."""
    try:
        with open(DATA_FILE, "r") as f:
            return json.load(f)
    except Exception as e:
        logger.warning(f"Failed to load neighborhoods.json: {e}")
        return {"neighborhoods": []}


@router.get("/search", response_model=SearchResponse)
def search_neighborhoods(
    q: str = Query(..., min_length=1),
    city: Optional[str] = Query(None, description="Filter to city"),
    state: Optional[str] = Query(None, description="Filter to state"),
    limit: int = Query(10, ge=1, le=20, description="Max results (default 10)"),
    live: bool = Query(True, description="Use live provider data (default true)")
):
    """
    Search for neighborhoods nationwide or in specific locations.

    Supports nationwide Indian location searches using multiple data providers.
    Automatically falls back to cached data if live search fails.

    Query Parameters:
    - q (str): Search query (e.g., "Sector 17", "Koramangala", "Bandra")
    - city (str, optional): Filter results to specific city
    - state (str, optional): Filter results to specific state
    - limit (int): Max results to return (1-20, default 10)
    - live (bool): Use live provider data (default true)

    Returns:
    - query: The search query that was submitted
    - results: List of matching locations (max limit)
    - count: Number of results returned

    Examples:
    - GET /api/maps/search?q=Sector+17&city=Chandigarh
    - GET /api/maps/search?q=Koramangala&city=Bangalore
    - GET /api/maps/search?q=Bandra+Mumbai
    - GET /api/maps/search?q=Anna+Nagar&state=Tamil+Nadu
    """
    try:
        query_lower = q.lower().strip()

        if len(query_lower) < 2:
            return SearchResponse(
                query=q,
                results=[],
                count=0
            )

        logger.info(
            f"Search: query='{q}' city='{city}' state='{state}' live={live}"
        )

        # Check cache if live is enabled
        cache_key = f"search:{query_lower}:{city}:{state}:{limit}"
        if live:
            cached = get_cached_response(cache_key)
            if cached:
                return SearchResponse(**cached)

        results = []

        # Try live provider-based search first
        if live:
            try:
                registry = get_provider_registry()
                locations = registry.search(query_lower, city, state)

                results = [
                    NeighborhoodBasic(
                        id=loc.location_id,
                        name=loc.name,
                        city=loc.city,
                        state=loc.state,
                        latitude=loc.latitude,
                        longitude=loc.longitude,
                        formatted_address=loc.formatted_address
                    )
                    for loc in locations[:limit]
                ]

                if results:
                    logger.info(f"Provider search found {len(results)} results")
                    response_dict = {
                        "query": q,
                        "results": [r.dict() for r in results],
                        "count": len(results)
                    }
                    set_cached_response("provider_registry", cache_key, response_dict, ttl_hours=24)
                    return SearchResponse(**response_dict)
            except Exception as e:
                logger.warning(f"Provider search failed: {e}")

        # Fallback: search local mock data (backward compatibility)
        logger.debug("Falling back to local JSON search")
        data = load_neighborhoods()
        matches = [
            NeighborhoodBasic(
                id=n["id"],
                name=n["name"],
                city=n["city"],
                state=n.get("state", ""),
                latitude=n["latitude"],
                longitude=n["longitude"],
                formatted_address=None
            )
            for n in data.get("neighborhoods", [])
            if (query_lower in n["name"].lower() or
                query_lower in n["city"].lower() or
                query_lower in n.get("state", "").lower())
        ]

        if city:
            matches = [m for m in matches if m.city.lower() == city.lower()]

        matches = matches[:limit]
        logger.info(f"JSON fallback found {len(matches)} results")

        return SearchResponse(
            query=q,
            results=matches,
            count=len(matches)
        )

    except Exception as e:
        logger.error(f"Search error for '{q}': {e}", exc_info=True)
        return SearchResponse(query=q, results=[], count=0)


@router.get("/neighborhood/{neighborhood_id}")
def get_neighborhood(neighborhood_id: str, live: bool = Query(True)):
    """
    Get detailed neighborhood data with scores.

    Returns comprehensive neighborhood information including:
    - Basic info: name, city, state, coordinates
    - Demographic data: population, area
    - Scores: overall score (0-100) and 6 category scores

    Path Parameters:
    - neighborhood_id (str): The neighborhood ID
      - Legacy format: integer (e.g., "1", "2") for backward compatibility
      - Provider format: "osm_123456" or "goog_ChIJ..."

    Query Parameters:
    - live (bool): If true, fetch real data from providers
                   Falls back to cached data on error (default true)

    Returns:
    - Neighborhood object with complete data and all 6 metrics

    Examples:
    - GET /api/maps/neighborhood/1 (legacy)
    - GET /api/maps/neighborhood/osm_307279842 (new)
    - GET /api/maps/neighborhood/goog_ChIJ... (new)

    Response Structure:
    {
      "id": "osm_307279842",
      "name": "Sector 17",
      "city": "Chandigarh",
      "state": "Punjab",
      "latitude": 30.7439,
      "longitude": 76.7955,
      "overall_score": 84,
      "metrics": [
        {"name": "Safety", "score": 85, "description": "..."},
        ... 5 more metrics
      ]
    }

    Status Codes:
    - 200 OK: Neighborhood found and data returned
    - 404 Not Found: Neighborhood ID does not exist
    - 500 Internal Server Error: Data fetch failed
    """
    try:
        logger.info(f"Fetching neighborhood: {neighborhood_id}")

        cache_key = f"neighborhood:{neighborhood_id}"
        if live:
            cached = get_cached_response(cache_key)
            if cached:
                return cached

        neighborhood_info = None
        overall_score = None
        metrics = None

        # Try to get from provider (if new format with prefix or large numeric OSM ID)
        is_numeric = neighborhood_id.isdigit()
        is_mock_id = is_numeric and int(neighborhood_id) in [1, 2, 3, 4, 5]

        if ("_" in neighborhood_id or (is_numeric and not is_mock_id)) and live:
            try:
                logger.debug(f"Trying provider lookup for {neighborhood_id}")
                registry = get_provider_registry()
                details = registry.get_location_details(neighborhood_id)

                neighborhood_info = {
                    "id": neighborhood_id,
                    "name": details.location.name,
                    "city": details.location.city,
                    "state": details.location.state,
                    "latitude": details.location.latitude,
                    "longitude": details.location.longitude,
                }
                logger.info(f"Provider found: {details.location.name}")

            except ValueError as e:
                logger.warning(f"Provider lookup failed: {e}")
                neighborhood_info = None

        # Fallback: try legacy ID lookup in JSON
        if not neighborhood_info:
            try:
                numeric_id = int(neighborhood_id)
                data = load_neighborhoods()

                for n in data.get("neighborhoods", []):
                    if n["id"] == numeric_id:
                        neighborhood_info = n
                        break

                if neighborhood_info:
                    logger.info(f"Found in JSON: {neighborhood_info['name']}")
            except (ValueError, Exception) as e:
                logger.debug(f"Legacy ID lookup failed: {e}")

        if not neighborhood_info:
            logger.warning(f"Neighborhood not found: {neighborhood_id}")
            raise HTTPException(status_code=404, detail="Neighborhood not found")

        # Calculate scores (use live Overpass scoring for provider IDs, deterministic for JSON/mock)
        if not overall_score:
            if isinstance(neighborhood_id, str) and "_" in neighborhood_id and "latitude" in neighborhood_info and "longitude" in neighborhood_info:
                logger.info(f"Calculating live scores using Overpass for coordinates: {neighborhood_info['latitude']}, {neighborhood_info['longitude']}")
                from backend.maps.services.live_data import get_live_scores_for_coords
                overall_score, live_metrics_dicts = get_live_scores_for_coords(
                    neighborhood_info["latitude"],
                    neighborhood_info["longitude"]
                )
                metrics = [
                    MetricScore(
                        name=m["name"],
                        score=m["score"],
                        description=m["description"]
                    ) for m in live_metrics_dicts
                ]
            else:
                try:
                    # Try numeric ID for backward compatibility
                    numeric_id = int(neighborhood_info.get("id", 0)) if isinstance(neighborhood_info.get("id"), (int, str)) else 0
                    overall_score, metrics = calculate_neighborhood_score(numeric_id)
                except Exception as e:
                    logger.warning(f"Score calculation failed: {e}")
                    # Provide default scores
                    overall_score = 75
                    metrics = [
                        MetricScore(name="Safety", score=75, description="Safety & Crime"),
                        MetricScore(name="Healthcare", score=75, description="Healthcare Access"),
                        MetricScore(name="Education", score=75, description="Education Quality"),
                        MetricScore(name="Connectivity", score=75, description="Connectivity"),
                        MetricScore(name="Environment", score=75, description="Environment"),
                        MetricScore(name="Infrastructure", score=75, description="Infrastructure"),
                    ]

        # Build response
        response = {
            "id": int(neighborhood_id) if (isinstance(neighborhood_id, int) or (isinstance(neighborhood_id, str) and neighborhood_id.isdigit())) else neighborhood_id,
            "name": neighborhood_info.get("name"),
            "city": neighborhood_info.get("city"),
            "state": neighborhood_info.get("state"),
            "latitude": neighborhood_info.get("latitude"),
            "longitude": neighborhood_info.get("longitude"),
            "overall_score": overall_score,
            "metrics": [m.dict() if hasattr(m, "dict") else m for m in metrics]
        }

        # Include optional fields
        if "population" in neighborhood_info:
            response["population"] = neighborhood_info["population"]
        if "area_sqmi" in neighborhood_info:
            response["area_sqmi"] = neighborhood_info["area_sqmi"]

        logger.info(
            f"Returning neighborhood data: "
            f"{neighborhood_info.get('name')} "
            f"(score: {overall_score})"
        )
        set_cached_response("provider_registry", cache_key, response, ttl_hours=24)
        return response

    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Error fetching neighborhood {neighborhood_id}: {e}",
            exc_info=True
        )
        raise HTTPException(status_code=500, detail="Failed to fetch neighborhood data")
