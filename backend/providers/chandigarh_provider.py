import re
import difflib
import logging
from typing import List, Optional
from .base import DataProvider, Location, LocationDetails
from .chandigarh.data import CHANDIGARH_LOCATIONS

logger = logging.getLogger(__name__)

def normalize_chandigarh_query(query: str) -> str:
    """Normalize query variations like s17, sec17, sector 17 to 'Sector X'."""
    query = query.lower().strip()
    
    # Handle variations of sectors: s17, sec17, sector17, s 17, sec 17, sector 17, sector-17
    match = re.match(r'^(s|sec|sector)[\s-]*(\d+)$', query)
    if match:
        return f"Sector {match.group(2)}"
        
    # Handle general variations
    if query == "itpark" or query == "it-park":
        return "IT Park"
    if query == "modernhousingcomplex" or query == "mhc":
        return "Modern Housing Complex"
    if query == "bapudham":
        return "Bapu Dham Colony"
    if query == "ramdarbar":
        return "Ram Darbar"
    if query == "maulijagran":
        return "Mauli Jagran"
    if query == "industrial area 1" or query == "ind area phase 1" or query == "industrial area phase 1":
        return "Industrial Area Phase I"
    if query == "industrial area 2" or query == "ind area phase 2" or query == "industrial area phase 2":
        return "Industrial Area Phase II"
        
    return query

class ChandigarhProvider(DataProvider):
    """Authoritative provider for all Chandigarh sectors and localities with fuzzy matching."""

    name = "chandigarh"
    priority = 5  # Highest priority to intercept Chandigarh-specific queries

    def __init__(self):
        self.data = CHANDIGARH_LOCATIONS

    def is_available(self) -> bool:
        return True

    def supports_region(self, state: str, city: Optional[str] = None) -> bool:
        # Boost/cover Chandigarh queries
        return (city and city.lower() == "chandigarh") or (state and state.lower() in ["ut", "chandigarh"])

    def search(
        self,
        query: str,
        city: Optional[str] = None,
        state: Optional[str] = None
    ) -> List[Location]:
        """Search local Chandigarh database with normalization and fuzzy matching."""
        normalized_q = normalize_chandigarh_query(query)
        logger.info(f"Chandigarh search: raw='{query}', normalized='{normalized_q}'")
        
        matches = []
        
        # 1. Exact match (case insensitive)
        normalized_q_lower = normalized_q.lower()
        for key, details in self.data.items():
            if key.lower() == normalized_q_lower:
                matches.append((key, details, 1.0))
                
        # 2. Starts with / Substring match
        if not matches:
            for key, details in self.data.items():
                if normalized_q_lower in key.lower() or key.lower() in normalized_q_lower:
                    # Score based on how close they are
                    confidence = len(normalized_q_lower) / len(key) if len(key) > 0 else 0.5
                    matches.append((key, details, round(confidence, 2)))

        # 3. Fuzzy matching fallback using difflib
        if not matches:
            close_keys = difflib.get_close_matches(normalized_q, self.data.keys(), n=5, cutoff=0.5)
            for key in close_keys:
                details = self.data[key]
                # Estimate confidence ratio
                ratio = difflib.SequenceMatcher(None, normalized_q.lower(), key.lower()).ratio()
                matches.append((key, details, round(ratio, 2)))

        # Sort matches by confidence (highest first) and limit to 10
        matches = sorted(matches, key=lambda x: x[2], reverse=True)[:10]

        # Convert to Location objects
        locations = []
        for name, details, confidence in matches:
            slug = name.replace(" ", "_")
            locations.append(Location(
                location_id=f"chd_{slug}",
                name=name,
                formatted_address=f"{name}, Chandigarh, India",
                city="Chandigarh",
                state="UT",
                pin_code="160017",
                latitude=details["latitude"],
                longitude=details["longitude"],
                provider=self.name,
                confidence=confidence,
                country="India"
            ))
            
        logger.info(f"Chandigarh search returned {len(locations)} matches")
        return locations

    def get_location_details(self, location_id: str) -> LocationDetails:
        """Fetch location details for a given chd_ ID."""
        slug = location_id.replace("chd_", "")
        name = slug.replace("_", " ")
        
        details = self.data.get(name)
        
        # Fallback to key lookup case-insensitive
        if not details:
            name_lower = name.lower()
            for key in self.data:
                if key.lower() == name_lower:
                    name = key
                    details = self.data[key]
                    break

        if not details:
            logger.error(f"Chandigarh location not found for ID: {location_id}")
            raise ValueError(f"Location {location_id} not found")

        loc = Location(
            location_id=location_id,
            name=name,
            formatted_address=f"{name}, Chandigarh, India",
            city="Chandigarh",
            state="UT",
            pin_code="160017",
            latitude=details["latitude"],
            longitude=details["longitude"],
            provider=self.name,
            confidence=1.0,
            country="India"
        )

        return LocationDetails(
            location_id=location_id,
            location=loc,
            description=f"Local administrative locality of {name} in Chandigarh.",
            types=["locality", "political"],
            boundaries=None,
            metadata=details
        )
