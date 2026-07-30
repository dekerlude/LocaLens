from pydantic import BaseModel, field_validator
from typing import Optional, List, Union
from datetime import datetime

class NeighborhoodBase(BaseModel):
    name: str
    city: str
    state: str
    country: str = "USA"
    latitude: float
    longitude: float

class NeighborhoodCreate(NeighborhoodBase):
    pass

class NeighborhoodResponse(NeighborhoodBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ScoreBase(BaseModel):
    overall_score: float
    safety_score: float
    connectivity_score: float
    healthcare_score: float
    education_score: float
    environment_score: float
    infrastructure_score: float

class ScoreCreate(ScoreBase):
    neighborhood_id: int

class ScoreResponse(ScoreBase):
    id: int
    neighborhood_id: int
    data_source: Optional[str] = None
    last_updated: datetime
    created_at: datetime

    class Config:
        from_attributes = True

class NeighborhoodWithScores(NeighborhoodResponse):
    scores: list[ScoreResponse] = []

class PersonalizationRequest(BaseModel):
    neighborhood_id: Union[int, str]
    priorities: List[str]

    @field_validator('priorities')
    @classmethod
    def validate_priorities(cls, v):
        if len(v) != 5:
            raise ValueError('Exactly 5 priorities must be selected')
        if len(set(v)) != 5:
            raise ValueError('Priorities must be unique')
        valid_factors = {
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
        }
        for priority in v:
            if priority not in valid_factors:
                raise ValueError(f'Invalid priority: {priority}')
        return v

class PersonalizedScoreResponse(BaseModel):
    personalizedScore: float
    factorBreakdown: dict
    strongestFactors: List[str]
    weakestFactors: List[str]

class AISummaryRequest(BaseModel):
    neighborhood_id: Union[int, str]
    priorities: List[str]
    personalizedScore: float
    factorBreakdown: dict

class AISummaryResponse(BaseModel):
    summary: str
