import json
import logging
from pathlib import Path
from typing import Optional
from pydantic import BaseModel

logger = logging.getLogger(__name__)

class Demographics(BaseModel):
    population: int
    area_sqkm: float
    households: int
    density: int
    data_quality: str

class DemographicsProvider:
    """Provides local demographic estimates for Chandigarh."""
    
    def __init__(self):
        self.data_file = Path(__file__).parent.parent / "maps" / "data" / "chandigarh_demographics.json"
        self._cache = {}
        self._load_data()
        
    def _load_data(self):
        try:
            if self.data_file.exists():
                with open(self.data_file, "r") as f:
                    data = json.load(f)
                    for item in data:
                        self._cache[item["id"]] = Demographics(**item)
        except Exception as e:
            logger.error(f"Failed to load demographics data: {e}")
            
    def get_demographics(self, location_id: str) -> Optional[Demographics]:
        # Simple lookup
        # OSM IDs or names could be mapped here. For simplicity, we assume location_id matches.
        return self._cache.get(location_id)
        
    def find_by_name(self, name: str) -> Optional[Demographics]:
        name_lower = name.lower()
        for item in self._cache.values():
            if name_lower in item.name.lower() or item.name.lower() in name_lower: # basic matching
                return item
        return None
