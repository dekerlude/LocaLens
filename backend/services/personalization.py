"""
Personalization service for handling priority-based neighborhood scoring.
"""
import json
import logging
from pathlib import Path
from typing import Union, Tuple, Dict
from backend.services.scoring import calculate_personalized_score
from backend.services.ai import generate_personalized_insight
from backend.providers.provider_registry import get_provider_registry

logger = logging.getLogger(__name__)
DATA_FILE = Path(__file__).parent.parent / "maps" / "data" / "neighborhoods.json"


def get_neighborhood_factors(neighborhood_id: Union[int, str]) -> Tuple[str, Dict[str, float]]:
    """
    Load factors and scores for any neighborhood ID (numeric JSON or string provider).
    
    Returns:
        Tuple of (neighborhood_name, factor_scores_dict)
    """
    is_numeric = isinstance(neighborhood_id, int) or (isinstance(neighborhood_id, str) and neighborhood_id.isdigit())
    
    if is_numeric:
        nid = int(neighborhood_id)
        with open(DATA_FILE, "r") as f:
            data = json.load(f)
        neighborhood = None
        for n in data["neighborhoods"]:
            if n["id"] == nid:
                neighborhood = n
                break
        if not neighborhood:
            raise ValueError(f"Neighborhood ID {neighborhood_id} not found")
        
        name = neighborhood["name"]
        safety = neighborhood.get("safety", 50)
        environment = neighborhood.get("environment", 50)
        connectivity = neighborhood.get("connectivity", 50)
        infrastructure = neighborhood.get("infrastructure", 50)
        education = neighborhood.get("education", 50)
        healthcare = neighborhood.get("healthcare", 50)
    else:
        # String/Provider neighborhood
        registry = get_provider_registry()
        details = registry.get_location_details(str(neighborhood_id))
        name = details.location.name
        
        # Fetch dynamic live scores using Overpass API
        try:
            from backend.maps.services.live_data import get_live_scores_for_coords
            _, live_metrics_dicts = get_live_scores_for_coords(
                details.location.latitude,
                details.location.longitude
            )
            metrics_map = {m["name"].lower(): m["score"] for m in live_metrics_dicts}
        except Exception as e:
            logger.warning(f"Failed to fetch live scores for personalization: {e}")
            from backend.maps.scoring import calculate_neighborhood_score
            try:
                # Use deterministic fallback score based on coordinate hashes or name
                numeric_hash = abs(hash(name)) % 1000
                _, metrics_list = calculate_neighborhood_score(numeric_hash)
                metrics_map = {m.name.lower(): m.score for m in metrics_list}
            except Exception:
                metrics_map = {}
        
        safety = metrics_map.get("safety", 75)
        environment = metrics_map.get("environment", 75)
        connectivity = metrics_map.get("connectivity", 75)
        infrastructure = metrics_map.get("infrastructure", 75)
        education = metrics_map.get("education", 75)
        healthcare = metrics_map.get("healthcare", 75)
        
    factors = {
        'safety': safety,
        'environment': environment,
        'transport': connectivity,
        'amenities': infrastructure,
        'schools': education,
        'healthcare': healthcare,
        'affordability': 50,
        'nightlife': 50,
        'parks': environment,
        'traffic': 100 - connectivity,
    }
    return name, factors


async def personalize_neighborhood_score(
    neighborhood_metrics: dict,
    priorities: list[str],
) -> dict:
    """
    Calculate personalized score based on user priorities.
    """
    try:
        return calculate_personalized_score(neighborhood_metrics, priorities)
    except ValueError as e:
        raise ValueError(f"Scoring failed: {str(e)}")


async def generate_personalization_insight(
    neighborhood_name: str,
    personalized_score: float,
    priorities: list[str],
    factor_breakdown: dict,
    strongest_factors: list[str],
    weakest_factors: list[str],
) -> str:
    """
    Generate AI insight about the personalized score.
    """
    return await generate_personalized_insight(
        neighborhood_name,
        personalized_score,
        priorities,
        factor_breakdown,
        strongest_factors,
        weakest_factors,
    )
