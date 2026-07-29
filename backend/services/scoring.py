"""
Scoring service for calculating neighborhood scores.
Handles both raw scores and personalized priority-based scoring.
"""

# Map priority factors to neighborhood metric fields
FACTOR_MAPPING = {
    'Safety & Crime': 'safety',
    'Environment & Air Quality': 'environment',
    'Public Transport': 'transport',
    'Basic Amenities': 'amenities',
    'Schools': 'schools',
    'Healthcare': 'healthcare',
    'Affordability': 'affordability',
    'Nightlife': 'nightlife',
    'Parks & Recreation': 'parks',
    'Traffic & Commute': 'traffic',
}

# All possible factors
ALL_FACTORS = list(FACTOR_MAPPING.keys())

def calculate_personalized_score(
    neighborhood_metrics: dict,
    priorities: list[str],
) -> dict:
    """
    Calculate a personalized neighborhood score based on user's top 5 priorities.

    Algorithm:
    1. Assign weights based on ranking: rank 1=10, 2=8, 3=6, 4=4, 5=2
    2. Unselected factors get weight 1
    3. Normalize weights to sum to 1.0
    4. Calculate weighted average using neighborhood metrics
    5. Return personalized score and factor breakdown
    """
    if not priorities or len(priorities) != 5:
        raise ValueError('Exactly 5 priorities must be provided')

    if len(set(priorities)) != 5:
        raise ValueError('Priorities must be unique')

    # Initialize raw weights
    weights = {}

    # Assign weights based on priority ranking (1-5)
    rank_weights = {
        0: 10,  # Rank 1 (first in list)
        1: 8,   # Rank 2
        2: 6,   # Rank 3
        3: 4,   # Rank 4
        4: 2,   # Rank 5
    }

    for rank, priority in enumerate(priorities):
        metric_key = FACTOR_MAPPING.get(priority)
        if metric_key:
            weights[metric_key] = rank_weights[rank]

    # Assign default weight (1) to unselected factors
    for factor in ALL_FACTORS:
        metric_key = FACTOR_MAPPING.get(factor)
        if metric_key not in weights:
            weights[metric_key] = 1

    # Normalize weights
    total_weight = sum(weights.values())
    normalized_weights = {k: v / total_weight for k, v in weights.items()}

    # Calculate weighted average
    personalized_score = 0.0
    factor_breakdown = {}

    for factor in ALL_FACTORS:
        metric_key = FACTOR_MAPPING.get(factor)
        metric_value = neighborhood_metrics.get(metric_key, 50)
        weight = normalized_weights.get(metric_key, 0)

        # Store factor score
        factor_breakdown[factor] = metric_value

        # Add to weighted sum
        personalized_score += metric_value * weight

    # Identify strongest and weakest factors
    sorted_factors = sorted(factor_breakdown.items(), key=lambda x: x[1], reverse=True)
    strongest_factors = [f[0] for f in sorted_factors[:3]]
    weakest_factors = [f[0] for f in sorted_factors[-3:]]

    return {
        'personalizedScore': round(personalized_score, 1),
        'factorBreakdown': factor_breakdown,
        'strongestFactors': strongest_factors,
        'weakestFactors': weakest_factors,
    }
