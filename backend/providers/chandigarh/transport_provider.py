import logging
from typing import Dict, Any, List
from .data import CHANDIGARH_LOCATIONS

logger = logging.getLogger(__name__)

class TransportProvider:
    """Provides public transport, road connectivity, and accessibility insights for Chandigarh."""

    def __init__(self):
        self.data = CHANDIGARH_LOCATIONS

    def get_transport_details(self, location_name: str) -> Dict[str, Any]:
        name_clean = location_name.strip()
        loc_data = self.data.get(name_clean)
        
        # Soft/Fuzzy match fallback
        if not loc_data:
            name_lower = name_clean.lower()
            for key in self.data:
                if key.lower() == name_lower or name_lower in key.lower() or key.lower() in name_lower:
                    loc_data = self.data[key]
                    break

        transit_stops = loc_data.get("transport", []) if loc_data else ["CTU Bus Stop"]
        
        # Determine closeness to major bus terminals (ISBT 17 / 43) or railway station
        isbt_close = any("isbt" in stop.lower() for stop in transit_stops)
        railway_close = any("railway" in stop.lower() for stop in transit_stops)
        
        connectivity_score = 90 if isbt_close or railway_close else 75
        
        return {
            "transit_stops": transit_stops,
            "connectivity_score": connectivity_score,
            "major_modes": ["CTU Local Buses", "Auto-rickshaws", "App Cab Services"],
            "road_condition": "Excellent (Standard Grid Pattern Link Roads)",
            "average_wait_time": "10-15 mins" if connectivity_score >= 80 else "15-20 mins"
        }
