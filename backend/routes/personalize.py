from fastapi import APIRouter, HTTPException
from backend.schemas.neighborhood import PersonalizationRequest, PersonalizedScoreResponse
from backend.services.personalization import personalize_neighborhood_score
from sqlalchemy.orm import Session
from fastapi import Depends
from backend.database.connection import get_db
from backend.database.models import Neighborhood, Score

router = APIRouter(prefix="/personalize", tags=["personalize"])


@router.post("", response_model=PersonalizedScoreResponse)
async def personalize_score(
    request: PersonalizationRequest,
    db: Session = Depends(get_db),
):
    """
    Calculate personalized neighborhood score based on user's priorities.

    Accepts exactly 5 unique priorities and returns:
    - personalized score (0-100)
    - factor breakdown with scores for all 10 factors
    - strongest 3 factors
    - weakest 3 factors
    """
    # Fetch neighborhood from database
    neighborhood = db.query(Neighborhood).filter(
        Neighborhood.id == request.neighborhood_id
    ).first()

    if not neighborhood:
        raise HTTPException(status_code=404, detail="Neighborhood not found")

    # Fetch neighborhood scores
    scores = db.query(Score).filter(
        Score.neighborhood_id == request.neighborhood_id
    ).first()

    if not scores:
        raise HTTPException(status_code=404, detail="Neighborhood scores not found")

    # Map database scores to metrics
    # TODO: Add missing fields to Score model (amenities_score, affordability_score, nightlife_score)
    neighborhood_metrics = {
        'safety': scores.safety_score,
        'environment': scores.environment_score or 50,
        'transport': scores.connectivity_score,
        'amenities': getattr(scores, 'amenities_score', None) or 50,
        'schools': scores.education_score,
        'healthcare': scores.healthcare_score,
        'affordability': getattr(scores, 'affordability_score', None) or 50,
        'nightlife': getattr(scores, 'nightlife_score', None) or 50,
        'parks': scores.environment_score or 50,
        'traffic': 100 - scores.connectivity_score,  # Inverse of connectivity
    }

    # Calculate personalized score
    result = await personalize_neighborhood_score(neighborhood_metrics, request.priorities)

    return PersonalizedScoreResponse(
        personalizedScore=result['personalizedScore'],
        factorBreakdown=result['factorBreakdown'],
        strongestFactors=result['strongestFactors'],
        weakestFactors=result['weakestFactors'],
    )
