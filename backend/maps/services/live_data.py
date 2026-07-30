"""Live data fetching from OpenStreetMap APIs with fallback to mock data."""

import logging
import json
from pathlib import Path
from typing import Optional, Dict, Any, Tuple, List
from urllib import request as urllib_request
from urllib.error import URLError, HTTPError
import urllib.parse

logger = logging.getLogger(__name__)

# Load mock neighborhoods data as fallback
DATA_FILE = Path(__file__).parent.parent / "data" / "neighborhoods.json"

# In-memory cache for successful live data fetches (by neighborhood_id)
_cache: Dict[int, Dict[str, Any]] = {}

# In-memory cache for live search results (by query string, e.g., "Rajpura")
_search_cache: Dict[str, List[Dict[str, Any]]] = {}


def _load_mock_neighborhoods() -> dict:
    """Load neighborhoods from JSON file (fallback)."""
    try:
        with open(DATA_FILE, "r") as f:
            return json.load(f)
    except Exception as e:
        logger.error(f"Failed to load mock neighborhoods: {e}")
        return {"neighborhoods": []}


def geocode_neighborhood(name: str, city: str) -> Optional[Tuple[float, float]]:
    """
    Geocode neighborhood using Nominatim API.
    Returns (latitude, longitude) or None if failed.
    """
    try:
        query = f"{name}, {city}, India"
        params = urllib.parse.urlencode({"q": query, "format": "json"})
        url = f"https://nominatim.openstreetmap.org/search?{params}"

        req = urllib_request.Request(url, headers={"User-Agent": "LocalLens/1.0"})
        with urllib_request.urlopen(req, timeout=5) as response:
            data = json.loads(response.read().decode())

        if data:
            first_result = data[0]
            lat = float(first_result["lat"])
            lon = float(first_result["lon"])
            logger.info(f"Geocoded {name}, {city} to ({lat}, {lon})")
            return (lat, lon)
        else:
            logger.warning(f"No geocoding results for {name}, {city}")
            return None
    except (URLError, HTTPError, ValueError, KeyError, OSError) as e:
        logger.warning(f"Geocoding failed for {name}, {city}: {e}")
        return None


def fetch_nearby_places(
    lat: float, lon: float, radius_km: float = 2.0
) -> Dict[str, List[Dict[str, Any]]]:
    """
    Fetch nearby places using Overpass API.
    Returns dict with keys: hospitals, schools, parks, restaurants, transport, police.
    """
    places = {
        "hospitals": [],
        "schools": [],
        "parks": [],
        "restaurants": [],
        "transport": [],
        "police": [],
    }

    # Build queries for different amenity types
    queries = {
        "hospitals": '[bbox];(node["amenity"="hospital"];node["amenity"="clinic"];);out center;',
        "schools": '[bbox];(node["amenity"="school"];node["amenity"="university"];);out center;',
        "parks": '[bbox];(way["leisure"="park"];node["leisure"="park"];);out center;',
        "restaurants": '[bbox];(node["amenity"="restaurant"];node["amenity"="cafe"];);out center;',
        "transport": '[bbox];(node["amenity"="bus_station"];node["public_transport"="stop_position"];);out center;',
        "police": '[bbox];(node["amenity"="police"];);out center;',
    }

    # Compute bbox: (south, west, north, east)
    # 1 degree ≈ 111 km
    delta = radius_km / 111.0
    bbox = f"{lat - delta},{lon - delta},{lat + delta},{lon + delta}"

    for category, query_template in queries.items():
        try:
            query = query_template.replace("[bbox]", f"[bbox:{bbox}]")
            req = urllib_request.Request(
                "https://overpass-api.de/api/interpreter",
                data=query.encode(),
                headers={"User-Agent": "LocalLens/1.0"},
                method="POST",
            )
            with urllib_request.urlopen(req, timeout=10) as response:
                data = json.loads(response.read().decode())

            elements = data.get("elements", [])
            count = len(elements)
            if count > 0:
                places[category] = elements
                logger.info(f"Found {count} {category} near ({lat}, {lon})")

        except (URLError, HTTPError, ValueError, KeyError, OSError) as e:
            logger.warning(f"Overpass query failed for {category}: {e}")
            continue

    return places


def estimate_metrics_from_places(places: Dict[str, List[Dict]]) -> Tuple[int, List[Dict]]:
    """
    Estimate metric scores based on nearby places.
    Returns (overall_score, list of metric dicts).
    """
    # Count amenities
    hospital_count = len(places.get("hospitals", []))
    school_count = len(places.get("schools", []))
    park_count = len(places.get("parks", []))
    restaurant_count = len(places.get("restaurants", []))
    transport_count = len(places.get("transport", []))
    police_count = len(places.get("police", []))

    # Normalize counts to 0-100 scores
    # Use reasonable thresholds: 10+ of something = 90+ score
    def normalize_count(count: int, threshold: int = 10) -> int:
        if count == 0:
            return 40
        if count >= threshold:
            return 90
        return 40 + (count / threshold) * 50

    # Calculate metric scores
    metrics = [
        {
            "name": "Safety",
            "score": min(100, 65 + police_count * 5),  # Police stations boost safety
            "description": "Crime rate and public safety measures",
        },
        {
            "name": "Healthcare",
            "score": int(normalize_count(hospital_count, threshold=5)),
            "description": "Access to hospitals and medical facilities",
        },
        {
            "name": "Education",
            "score": int(normalize_count(school_count, threshold=8)),
            "description": "School quality and educational institutions",
        },
        {
            "name": "Connectivity",
            "score": int(normalize_count(transport_count, threshold=10)),
            "description": "Public transit and traffic conditions",
        },
        {
            "name": "Environment",
            "score": int(normalize_count(park_count, threshold=5)),
            "description": "Green spaces and air quality",
        },
        {
            "name": "Infrastructure",
            "score": int(
                normalize_count(
                    restaurant_count + transport_count, threshold=15
                )
            ),  # Combined amenities
            "description": "Roads, utilities, and public services",
        },
    ]

    # Calculate overall score as average
    overall_score = round(sum(m["score"] for m in metrics) / len(metrics))

    return overall_score, metrics


def get_live_neighborhood_data(
    neighborhood_id: int, name: str, city: str, state: str
) -> Optional[Dict[str, Any]]:
    """
    Fetch live neighborhood data from OSM APIs with caching.
    Returns a dict matching NeighborhoodResponse structure, or None if failed.
    Falls back to mock data on any error.
    Caches successful results in-memory for the session.
    """
    # Check cache first
    if neighborhood_id in _cache:
        logger.info(f"Returning cached live data for neighborhood {neighborhood_id}")
        return _cache[neighborhood_id]

    try:
        # Step 1: Geocode
        coords = geocode_neighborhood(name, city)
        if not coords:
            logger.warning(
                f"Could not geocode {name}, {city}. Falling back to mock data."
            )
            return None

        lat, lon = coords

        # Step 2: Fetch nearby places
        places = fetch_nearby_places(lat, lon, radius_km=2.0)

        # Step 3: Estimate metrics
        overall_score, metrics = estimate_metrics_from_places(places)

        # Build response matching NeighborhoodResponse structure
        result = {
            "id": neighborhood_id,
            "name": name,
            "city": city,
            "state": state,
            "latitude": lat,
            "longitude": lon,
            "population": 0,  # Not available from OSM
            "area_sqmi": 0.0,  # Not available from OSM
            "overall_score": overall_score,
            "metrics": metrics,
            "live": True,  # Marker that this is live data
        }

        # Cache successful result
        _cache[neighborhood_id] = result
        logger.info(f"Cached live data for neighborhood {neighborhood_id}")

        return result

    except Exception as e:
        logger.error(f"Unexpected error fetching live data for {name}, {city}: {e}")
        return None


def get_neighborhood_with_fallback(
    neighborhood_id: int, name: str, city: str, state: str, use_live: bool = False
) -> Optional[Dict[str, Any]]:
    """
    Get neighborhood data, optionally from live APIs with fallback to mock.

    Args:
        neighborhood_id: The neighborhood ID
        name: Neighborhood name
        city: City name
        state: State/region
        use_live: If True, try live APIs; fallback to mock on any error

    Returns:
        Dict with neighborhood data, or None if not found
    """
    if use_live:
        logger.info(f"Attempting to fetch live data for {name}, {city}")
        live_data = get_live_neighborhood_data(
            neighborhood_id, name, city, state
        )
        if live_data:
            return live_data
        logger.warning(
            f"Live data fetch failed for {name}, {city}. Falling back to mock."
        )

    # Fallback to mock data
    mock_data = _load_mock_neighborhoods()
    for n in mock_data.get("neighborhoods", []):
        if n["id"] == neighborhood_id:
            return n  # Return raw neighborhood data; caller will compute scores

    return None


def search_live(query: str) -> List[Dict[str, Any]]:
    """
    Search for a neighborhood using live Nominatim geocoding.
    Returns list of NeighborhoodBasic-compatible dicts with real coordinates.
    Results are cached in-memory.

    Args:
        query: City or neighborhood name to search

    Returns:
        List of results with id, name, city, state, latitude, longitude
        Empty list if not found or error occurs
    """
    # Check cache first
    if query in _search_cache:
        logger.info(f"Returning cached live search for '{query}'")
        return _search_cache[query]

    results = []

    try:
        # Query Nominatim directly to get OSM IDs and display names
        search_queries = [f"{query}, India", query]

        for search_query in search_queries:
            params = urllib.parse.urlencode({"q": search_query, "format": "json", "limit": 5})
            url = f"https://nominatim.openstreetmap.org/search?{params}"

            req = urllib_request.Request(url, headers={"User-Agent": "LocalLens/1.0"})
            with urllib_request.urlopen(req, timeout=5) as response:
                data = json.loads(response.read().decode())

            if data:
                for item in data:
                    # Extract real OSM ID from Nominatim response
                    osm_id = item.get("osm_id")
                    display_name = item.get("display_name", query)
                    lat = float(item.get("lat", 0))
                    lon = float(item.get("lon", 0))

                    # Parse display_name to extract city/neighborhood
                    # Format is usually: "neighborhood, city, state, country"
                    name_parts = [p.strip() for p in display_name.split(",")]
                    name = name_parts[0] if name_parts else query
                    city = name_parts[1] if len(name_parts) > 1 else ""
                    state = name_parts[2] if len(name_parts) > 2 else "India"

                    result = {
                        "id": int(osm_id) if osm_id else -hash(query) % 2147483647,
                        "name": name,
                        "city": city if city else query,
                        "state": state,
                        "latitude": lat,
                        "longitude": lon,
                    }
                    results.append(result)
                    logger.info(f"Found live search result for '{query}': {name}, {city} ({lat}, {lon}) [OSM ID: {osm_id}]")

                if results:
                    break

    except (URLError, HTTPError, ValueError, KeyError, OSError) as e:
        logger.warning(f"Live search failed for '{query}': {e}")

    # Cache the result (even if empty, to avoid repeated failed queries)
    _search_cache[query] = results
    logger.info(f"Cached live search for '{query}' ({len(results)} results)")

    return results


def get_live_scores_for_coords(lat: float, lon: float) -> Tuple[int, List[Dict[str, Any]]]:
    """
    Fetch nearby amenities and compute live category scores for coordinates.
    """
    try:
        places = fetch_nearby_places(lat, lon, radius_km=2.0)
        return estimate_metrics_from_places(places)
    except Exception as e:
        logger.warning(f"Failed to fetch live scores for coords ({lat}, {lon}): {e}")
        # Default scores if live API fails
        default_metrics = [
            {"name": "Safety", "score": 75, "description": "Safety & Crime"},
            {"name": "Healthcare", "score": 75, "description": "Healthcare Access"},
            {"name": "Education", "score": 75, "description": "Education Quality"},
            {"name": "Connectivity", "score": 75, "description": "Connectivity"},
            {"name": "Environment", "score": 75, "description": "Environment"},
            {"name": "Infrastructure", "score": 75, "description": "Infrastructure"},
        ]
        return 75, default_metrics
