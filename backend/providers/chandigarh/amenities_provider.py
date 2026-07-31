import logging
from typing import Dict, Any, List
from .data import CHANDIGARH_LOCATIONS

logger = logging.getLogger(__name__)

class AmenitiesProvider:
    """Aggregates and formats nearby amenities and local parking availability."""

    def __init__(self):
        self.data = CHANDIGARH_LOCATIONS

    def get_amenities(self, location_name: str) -> Dict[str, Any]:
        """Get structured list of local amenities for a neighborhood."""
        name_clean = location_name.strip()
        loc_data = self.data.get(name_clean)
        
        # Soft/Fuzzy match fallback
        if not loc_data:
            name_lower = name_clean.lower()
            for key in self.data:
                if key.lower() == name_lower or name_lower in key.lower() or key.lower() in name_lower:
                    loc_data = self.data[key]
                    break
        
        if not loc_data:
            return {
                "hospitals": ["Local clinics", "PGI Hospital Chandigarh (Fallback)"],
                "schools": ["Sector Govt Model School"],
                "parks": ["Neighborhood Park", "Leisure Valley (Fallback)"],
                "markets": ["Sector Booth Market"],
                "transport": ["CTU Bus Stop"],
                "police_stations": ["Sector Police Station"],
                "fire_stations": ["Central Fire Station Sector 17"],
                "parking": "Street parking available"
            }

        return {
            "hospitals": loc_data.get("hospitals", []),
            "schools": loc_data.get("schools", []),
            "parks": loc_data.get("parks", []),
            "markets": loc_data.get("markets", []),
            "transport": loc_data.get("transport", []),
            "police_stations": loc_data.get("police_stations", []),
            "fire_stations": loc_data.get("fire_stations", []),
            "parking": loc_data.get("parking", "Available")
        }
