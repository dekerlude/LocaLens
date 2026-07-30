import json
import logging
from pathlib import Path
from fastapi import APIRouter, HTTPException
from backend.schemas.neighborhood import AISummaryRequest, AISummaryResponse
from backend.services.ai import generate_personalized_insight

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/summary", tags=["summary"])

# Load neighborhoods data
DATA_FILE = Path(__file__).parent.parent / "maps" / "data" / "neighborhoods.json"


def load_neighborhoods() -> dict:
    """Load neighborhoods from JSON file."""
    with open(DATA_FILE, "r") as f:
        return json.load(f)


@router.post("", response_model=AISummaryResponse)
async def generate_summary(request: AISummaryRequest):
    """
    Generate AI insight for a personalized neighborhood score.

    Takes personalized score data and generates a 150-300 word explanation of:
    - Why the personalized score resulted from the priorities
    - Which priorities influenced the score most
    - Important trade-offs
    - Who this neighborhood is best suited for
    - Practical observations
    """
    try:
        # Load neighborhood data
        data = load_neighborhoods()
        neighborhood = None
        for n in data["neighborhoods"]:
            if n["id"] == request.neighborhood_id:
                neighborhood = n
                break

        if not neighborhood:
            logger.warning(f"Neighborhood not found: {request.neighborhood_id}")
            raise HTTPException(status_code=404, detail="Neighborhood not found")

        # Validate factor breakdown
        if not request.factorBreakdown:
            raise HTTPException(
                status_code=400, detail="Factor breakdown data required"
            )

        # Get strongest and weakest factors from factor breakdown
        sorted_factors = sorted(
            request.factorBreakdown.items(), key=lambda x: x[1], reverse=True
        )
        strongest_factors = [f[0] for f in sorted_factors[:3]]
        weakest_factors = [f[0] for f in sorted_factors[-3:]]

        # Generate AI insight
        insight = await generate_personalized_insight(
            neighborhood_name=neighborhood.get('name', 'Unknown'),
            personalized_score=request.personalizedScore,
            priorities=request.priorities,
            factor_breakdown=request.factorBreakdown,
            strongest_factors=strongest_factors,
            weakest_factors=weakest_factors,
        )

        return AISummaryResponse(summary=insight)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Summary generation error: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to generate summary")
