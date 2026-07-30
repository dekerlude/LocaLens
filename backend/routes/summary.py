import json
from pathlib import Path
from fastapi import APIRouter, HTTPException
from backend.schemas.neighborhood import AISummaryRequest, AISummaryResponse
from backend.services.personalization import generate_personalization_insight

router = APIRouter(prefix="/summary", tags=["summary"])

DATA_FILE = Path(__file__).parent.parent / "maps" / "data" / "neighborhoods.json"

def load_neighborhoods() -> dict:
    with open(DATA_FILE, "r") as f:
        return json.load(f)


@router.post("", response_model=AISummaryResponse)
async def generate_summary(request: AISummaryRequest):
    data = load_neighborhoods()

    neighborhood_name = None
    for n in data["neighborhoods"]:
        if n["id"] == request.neighborhood_id:
            neighborhood_name = n["name"]
            break

    if not neighborhood_name:
        raise HTTPException(status_code=404, detail="Neighborhood not found")

    if not request.factorBreakdown:
        raise HTTPException(status_code=400, detail="Factor breakdown data required")

    sorted_factors = sorted(
        request.factorBreakdown.items(), key=lambda x: x[1], reverse=True
    )
    strongest_factors = [f[0] for f in sorted_factors[:3]]
    weakest_factors = [f[0] for f in sorted_factors[-3:]]

    insight = await generate_personalization_insight(
        neighborhood_name=neighborhood_name,
        personalized_score=request.personalizedScore,
        priorities=request.priorities,
        factor_breakdown=request.factorBreakdown,
        strongest_factors=strongest_factors,
        weakest_factors=weakest_factors,
    )

    return AISummaryResponse(summary=insight)
