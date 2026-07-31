import logging
from typing import Dict, Any, List
from .data import CHANDIGARH_LOCATIONS

logger = logging.getLogger(__name__)

class HealthcareProvider:
    """Provides healthcare accessibility details and facilities for Chandigarh."""

    def __init__(self):
        self.data = CHANDIGARH_LOCATIONS

    def get_healthcare_details(self, location_name: str) -> Dict[str, Any]:
        name_clean = location_name.strip()
        loc_data = self.data.get(name_clean)
        
        # Soft/Fuzzy match fallback
        if not loc_data:
            name_lower = name_clean.lower()
            for key in self.data:
                if key.lower() == name_lower or name_lower in key.lower() or key.lower() in name_lower:
                    loc_data = self.data[key]
                    break

        hospitals = loc_data.get("hospitals", []) if loc_data else ["Sector Dispensary"]
        
        # Proximity to major institutions (PGI/GMSH/GMCH)
        pgi_close = any("pgi" in h.lower() for h in hospitals)
        gmsh_close = any("gmsh" in h.lower() for h in hospitals)
        gmch_close = any("gmch" in h.lower() for h in hospitals)
        
        has_major = pgi_close or gmsh_close or gmch_close
        accessibility = "Immediate (Major Hospital)" if has_major else "High (Dispensary Proximity)"
        
        return {
            "hospitals": hospitals,
            "accessibility_level": accessibility,
            "emergency_services": "24/7 Available" if has_major else "Daytime Only (Dispensary)",
            "specialist_availability": "Multi-Specialty" if has_major else "General Physician & Pediatrician",
            "pharmacy_proximity": "Within 500m"
        }
