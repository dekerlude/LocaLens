from fastapi import APIRouter, Query
from typing import list

router = APIRouter(prefix="/search", tags=["search"])

@router.get("")
async def search_neighborhoods(q: str = Query(..., min_length=2)):
    """
    Search for neighborhoods by name.
    """
    return {"results": []}
