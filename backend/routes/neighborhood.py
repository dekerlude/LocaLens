from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/neighborhood", tags=["neighborhood"])

@router.get("/{neighborhood_id}")
async def get_neighborhood(neighborhood_id: int):
    """
    Get neighborhood data with scores.
    """
    return {"neighborhood_id": neighborhood_id, "scores": []}
