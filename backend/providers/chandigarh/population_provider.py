import logging
from typing import Optional, Dict, Any
from pydantic import BaseModel
from .data import CHANDIGARH_LOCATIONS

logger = logging.getLogger(__name__)

class PopulationData(BaseModel):
    name: str
    population: Optional[int] = None
    population_status: str  # exact, estimated, unavailable
    area_sqkm: Optional[float] = None
    density: Optional[int] = None
    households: Optional[int] = None
    ward: Optional[str] = None
    admin_region: str

class PopulationProvider:
    """Provides demographic and population data for Chandigarh localities."""

    def __init__(self):
        self.data = CHANDIGARH_LOCATIONS

    def get_population_details(self, location_name: str) -> Optional[PopulationData]:
        # Normalize and match location name
        name_clean = location_name.strip()
        
        # Exact match first
        loc_data = self.data.get(name_clean)
        
        # Soft/Fuzzy match fallback
        if not loc_data:
            name_lower = name_clean.lower()
            for key in self.data:
                if key.lower() == name_lower or name_lower in key.lower() or key.lower() in name_lower:
                    name_clean = key
                    loc_data = self.data[key]
                    break
        
        if not loc_data:
            logger.warning(f"Population data not found for {location_name}")
            return None

        pop = loc_data.get("population")
        area = loc_data.get("area_sqkm")
        
        density = None
        if pop and area and area > 0:
            density = int(pop / area)
            
        return PopulationData(
            name=name_clean,
            population=pop,
            population_status=loc_data.get("population_status", "unavailable"),
            area_sqkm=area,
            density=density,
            households=loc_data.get("households"),
            ward=loc_data.get("ward"),
            admin_region=loc_data.get("admin_region", "Chandigarh")
        )
