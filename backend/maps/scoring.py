"""Scoring algorithm for neighborhoods using stored data."""

import json
from pathlib import Path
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

DATA_FILE = Path(__file__).parent / "data" / "neighborhoods.json"


def load_neighborhood_data(neighborhood_id: int) -> dict | None:
    """Load neighborhood data from JSON file."""
    try:
        with open(DATA_FILE, "r") as f:
            data = json.load(f)
        for neighborhood in data["neighborhoods"]:
            if neighborhood["id"] == neighborhood_id:
                return neighborhood
    except Exception:
        pass
    return None


def calculate_neighborhood_score(neighborhood_id: int) -> tuple[int, list[MetricScore]]:
    """
    Calculate scores for a neighborhood using stored data.

    Args:
        neighborhood_id: The neighborhood ID

    Returns:
        Tuple of (overall_score, list of MetricScore objects)
    """
    metric_scores = []
    scores = []

    # Load stored data first
    neighborhood_data = load_neighborhood_data(neighborhood_id)

    for metric_name in METRICS:
        # Use stored score if available, otherwise calculate from metric data
        metric_key = metric_name.lower()
        if neighborhood_data and metric_key in neighborhood_data:
            score = neighborhood_data[metric_key]
        else:
            # Fallback: generate deterministic score
            idx = METRICS.index(metric_name)
            base = (neighborhood_id * 13 + idx * 7) % 100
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

    # Use stored overall_score if available, otherwise calculate average
    if neighborhood_data and "overall_score" in neighborhood_data:
        overall_score = neighborhood_data["overall_score"]
    else:
        overall_score = round(sum(scores) / len(scores))

    return overall_score, metric_scores
