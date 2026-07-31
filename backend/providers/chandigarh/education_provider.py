import logging
from typing import Dict, Any, List
from .data import CHANDIGARH_LOCATIONS

logger = logging.getLogger(__name__)

class EducationProvider:
    """Provides education accessibility insights and statistics for Chandigarh."""

    def __init__(self):
        self.data = CHANDIGARH_LOCATIONS

    def get_education_details(self, location_name: str) -> Dict[str, Any]:
        name_clean = location_name.strip()
        loc_data = self.data.get(name_clean)
        
        # Soft/Fuzzy match fallback
        if not loc_data:
            name_lower = name_clean.lower()
            for key in self.data:
                if key.lower() == name_lower or name_lower in key.lower() or key.lower() in name_lower:
                    loc_data = self.data[key]
                    break

        schools = loc_data.get("schools", []) if loc_data else ["Local Sector Schools"]
        
        # Determine college presence/closeness
        colleges = []
        if loc_data:
            for l in loc_data.get("landmarks", []):
                if "college" in l["name"].lower() or "university" in l["name"].lower():
                    colleges.append(l["name"])
        
        # Proximity score based on school/college availability
        has_colleges = len(colleges) > 0
        accessibility = "High" if len(schools) > 1 or has_colleges else "Medium"
        
        return {
            "schools": schools,
            "colleges": colleges,
            "accessibility_level": accessibility,
            "infrastructure_rating": "Excellent" if accessibility == "High" else "Good",
            "student_facilities": ["Smart Classrooms", "Playground", "Library"] if accessibility == "High" else ["Playground", "Library"]
        }
