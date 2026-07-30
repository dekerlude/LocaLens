import json
import logging
from pathlib import Path
from fastapi import APIRouter, HTTPException
from backend.schemas.neighborhood import PersonalizationRequest, PersonalizedScoreResponse
from backend.services.scoring import calculate_personalized_score
from backend.services.personalization import get_neighborhood_factors

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/personalize", tags=["personalize"])

# Load neighborhoods data
DATA_FILE = Path(__file__).parent.parent / "maps" / "data" / "neighborhoods.json"


def load_neighborhoods() -> dict:
    """Load neighborhoods from JSON file."""
    with open(DATA_FILE, "r") as f:
        return json.load(f)


@router.post("", response_model=PersonalizedScoreResponse)
async def personalize_score(request: PersonalizationRequest):
    """
    Calculate personalized neighborhood score based on user's priorities.

    Accepts exactly 5 unique priorities and returns:
    - personalized score (0-100)
    - factor breakdown with scores for all 10 factors
    - strongest 3 factors
    - weakest 3 factors
    """
    try:
        # Validate exactly 5 unique priorities
        if len(request.priorities) != 5:
            raise HTTPException(
                status_code=400,
                detail="Exactly 5 priorities must be selected"
            )

        if len(set(request.priorities)) != 5:
            raise HTTPException(
                status_code=400,
                detail="Priorities must be unique"
            )

        # Resolve neighborhood factors and name
        try:
            name, neighborhood_metrics = get_neighborhood_factors(request.neighborhood_id)
        except Exception as e:
            logger.warning(f"Neighborhood lookup failed for {request.neighborhood_id}: {e}")
            raise HTTPException(status_code=404, detail="Neighborhood not found")

        # Calculate personalized score
        result = calculate_personalized_score(neighborhood_metrics, request.priorities)

        return PersonalizedScoreResponse(
            personalizedScore=result['personalizedScore'],
            factorBreakdown=result['factorBreakdown'],
            strongestFactors=result['strongestFactors'],
            weakestFactors=result['weakestFactors'],
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Personalization error: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to calculate personalized score")
