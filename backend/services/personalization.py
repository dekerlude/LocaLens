"""
Personalization service for handling priority-based neighborhood scoring.
"""
from backend.services.scoring import calculate_personalized_score
from backend.services.ai import generate_personalized_insight


async def personalize_neighborhood_score(
    neighborhood_metrics: dict,
    priorities: list[str],
) -> dict:
    """
    Calculate personalized score based on user priorities.

    Args:
        neighborhood_metrics: Dictionary of neighborhood factor scores
        priorities: List of 5 selected priorities in order of importance

    Returns:
        Dictionary with personalized score, factor breakdown, strengths, and weaknesses

    Raises:
        ValueError: If priorities are invalid or metrics are missing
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

    Args:
        neighborhood_name: Name of the neighborhood
        personalized_score: Calculated personalized score
        priorities: User's selected priorities
        factor_breakdown: Dictionary of all factor scores
        strongest_factors: Top 3 strongest factors
        weakest_factors: Top 3 weakest factors

    Returns:
        AI-generated insight explaining the personalized score
    """
    return await generate_personalized_insight(
        neighborhood_name,
        personalized_score,
        priorities,
        factor_breakdown,
        strongest_factors,
        weakest_factors,
    )
