from fastapi import APIRouter, HTTPException
from backend.schemas.neighborhood import PersonalizationRequest, PersonalizedScoreResponse
from backend.services.personalization import personalize_neighborhood_score
from backend.maps.scoring import calculate_neighborhood_score

router = APIRouter(prefix="/personalize", tags=["personalize"])


@router.post("", response_model=PersonalizedScoreResponse)
async def personalize_score(request: PersonalizationRequest):
    overall_score, metric_scores = calculate_neighborhood_score(request.neighborhood_id)

    metrics_map = {m.name.lower(): m.score for m in metric_scores}

    neighborhood_metrics = {
        'safety': metrics_map.get('safety', 50),
        'environment': metrics_map.get('environment', 50),
        'transport': metrics_map.get('connectivity', 50),
        'amenities': metrics_map.get('infrastructure', 50),
        'schools': metrics_map.get('education', 50),
        'healthcare': metrics_map.get('healthcare', 50),
        'affordability': 60,
        'nightlife': 50,
        'parks': metrics_map.get('environment', 50),
        'traffic': 100 - metrics_map.get('connectivity', 50),
    }

    result = await personalize_neighborhood_score(neighborhood_metrics, request.priorities)

    return PersonalizedScoreResponse(
        personalizedScore=result['personalizedScore'],
        factorBreakdown=result['factorBreakdown'],
        strongestFactors=result['strongestFactors'],
        weakestFactors=result['weakestFactors'],
    )
