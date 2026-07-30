"""
Scoring service for calculating neighborhood scores.
Handles both raw scores and personalized priority-based scoring.

Algorithm: Weighted scoring based on user's ranked priorities
1. Assign weights based on ranking: rank 1=10, 2=8, 3=6, 4=4, 5=2
2. Unselected factors get weight 1
3. Normalize weights to sum to 1.0
4. Calculate weighted average using neighborhood metrics
5. Return personalized score (0-100) and factor breakdown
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

# All possible factors in consistent order
ALL_FACTORS = [
    'Safety & Crime',
    'Environment & Air Quality',
    'Public Transport',
    'Basic Amenities',
    'Schools',
    'Healthcare',
    'Affordability',
    'Nightlife',
    'Parks & Recreation',
    'Traffic & Commute',
]


def calculate_personalized_score(
    neighborhood_metrics: dict,
    priorities: list[str],
) -> dict:
    """
    Calculate a personalized neighborhood score based on user's top 5 priorities.

    Args:
        neighborhood_metrics: Dictionary mapping metric keys to scores (0-100)
        priorities: List of exactly 5 unique priority strings in ranked order

    Returns:
        Dictionary with:
        - personalizedScore (float): Weighted score 0-100
        - factorBreakdown (dict): Score for all 10 factors
        - strongestFactors (list): Top 3 factors by score
        - weakestFactors (list): Bottom 3 factors by score

    Algorithm:
    1. Assign weights based on ranking: rank 1=10, 2=8, 3=6, 4=4, 5=2
    2. Unselected factors get weight 1
    3. Normalize weights to sum to 1.0
    4. Calculate weighted average: personalizedScore = Σ(factor_score × normalized_weight)
    5. Identify top 3 and bottom 3 factors by score
    """
    if not priorities or len(priorities) != 5:
        raise ValueError('Exactly 5 priorities must be provided')

    if len(set(priorities)) != 5:
        raise ValueError('Priorities must be unique')

    # Validate all priorities are valid
    for priority in priorities:
        if priority not in FACTOR_MAPPING:
            raise ValueError(f'Invalid priority: {priority}')

    # Initialize weights dictionary
    weights = {}

    # Rank-based weights for selected priorities
    rank_weights = {
        0: 10,  # Rank 1 (highest priority)
        1: 8,   # Rank 2
        2: 6,   # Rank 3
        3: 4,   # Rank 4
        4: 2,   # Rank 5
    }

    # Assign weights to selected priorities based on rank
    for rank, priority in enumerate(priorities):
        metric_key = FACTOR_MAPPING.get(priority)
        weights[metric_key] = rank_weights[rank]

    # Assign weight 1 to unselected factors
    for factor in ALL_FACTORS:
        metric_key = FACTOR_MAPPING.get(factor)
        if metric_key not in weights:
            weights[metric_key] = 1

    # Normalize weights to sum to 1.0
    total_weight = sum(weights.values())
    normalized_weights = {k: v / total_weight for k, v in weights.items()}

    # Calculate personalized score and factor breakdown
    personalized_score = 0.0
    factor_breakdown = {}

    for factor in ALL_FACTORS:
        metric_key = FACTOR_MAPPING.get(factor)
        # Get metric value, default to 50 if missing
        metric_value = neighborhood_metrics.get(metric_key, 50)
        # Clamp to 0-100 range
        metric_value = max(0, min(100, metric_value))
        weight = normalized_weights.get(metric_key, 0)

        # Store factor score
        factor_breakdown[factor] = metric_value

        # Add to weighted sum
        personalized_score += metric_value * weight

    # Clamp personalized score to 0-100 and round to 1 decimal
    personalized_score = max(0, min(100, round(personalized_score, 1)))

    # Identify strongest and weakest factors
    sorted_factors = sorted(
        factor_breakdown.items(),
        key=lambda x: x[1],
        reverse=True
    )
    strongest_factors = [f[0] for f in sorted_factors[:3]]
    weakest_factors = [f[0] for f in sorted_factors[-3:]]

    return {
        'personalizedScore': personalized_score,
        'factorBreakdown': factor_breakdown,
        'strongestFactors': strongest_factors,
        'weakestFactors': weakest_factors,
    }
