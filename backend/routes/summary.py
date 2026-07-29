from fastapi import APIRouter, HTTPException, Depends
from backend.schemas.neighborhood import AISummaryRequest, AISummaryResponse
from backend.services.personalization import generate_personalization_insight
from sqlalchemy.orm import Session
from backend.database.connection import get_db
from backend.database.models import Neighborhood

router = APIRouter(prefix="/summary", tags=["summary"])


@router.post("", response_model=AISummaryResponse)
async def generate_summary(
    request: AISummaryRequest,
    db: Session = Depends(get_db),
):
    """
    Generate AI insight for a personalized neighborhood score.

    Takes personalized score data and generates a 150-200 word explanation of:
    - Why the personalized score resulted from the priorities
    - Which priorities influenced the score most
    - Important trade-offs
    - Who this neighborhood is best suited for
    - Practical observations
    """
    # Fetch neighborhood
    neighborhood = db.query(Neighborhood).filter(
        Neighborhood.id == request.neighborhood_id
    ).first()

    if not neighborhood:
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
    insight = await generate_personalization_insight(
        neighborhood_name=neighborhood.name,
        personalized_score=request.personalizedScore,
        priorities=request.priorities,
        factor_breakdown=request.factorBreakdown,
        strongest_factors=strongest_factors,
        weakest_factors=weakest_factors,
    )

    return AISummaryResponse(summary=insight)
