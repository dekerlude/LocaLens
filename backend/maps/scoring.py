"""Mock scoring algorithm for neighborhoods."""

from .models import MetricScore


METRICS = [
    "Safety",
    "Healthcare",
    "Education",
    "Connectivity",
    "Environment",
    "Infrastructure",
]

METRIC_DESCRIPTIONS = {
    "Safety": "Crime rate and public safety measures",
    "Healthcare": "Access to hospitals and medical facilities",
    "Education": "School quality and educational institutions",
    "Connectivity": "Public transit and traffic conditions",
    "Environment": "Green spaces and air quality",
    "Infrastructure": "Roads, utilities, and public services",
}


def calculate_neighborhood_score(neighborhood_id: int) -> tuple[int, list[MetricScore]]:
    """
    Calculate mock scores for a neighborhood.

    Args:
        neighborhood_id: The neighborhood ID (used for deterministic scoring)

    Returns:
        Tuple of (overall_score, list of MetricScore objects)
    """
    metric_scores = []
    scores = []

    for idx, metric_name in enumerate(METRICS):
        # Deterministic but varied: each neighborhood/metric combo gets consistent score
        base = (neighborhood_id * 13 + idx * 7) % 100
        # Add slight variance based on metric and neighborhood
        variance = ((neighborhood_id + idx) * 11) % 20 - 10
        score = max(0, min(100, base + variance))

        metric_scores.append(
            MetricScore(
                name=metric_name,
                score=score,
                description=METRIC_DESCRIPTIONS[metric_name],
            )
        )
        scores.append(score)

    # Overall score is average of all metrics
    overall_score = round(sum(scores) / len(scores))

    return overall_score, metric_scores
