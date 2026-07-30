"""OpenStreetMap Nominatim API provider."""

import logging
import requests
from typing import List, Optional, Dict, Any
from .base import DataProvider, Location, LocationDetails

logger = logging.getLogger(__name__)


class OpenStreetMapProvider(DataProvider):
    """
    OpenStreetMap Nominatim API provider.

    Provides free worldwide geocoding using OpenStreetMap data.
    Slightly lower accuracy than Google but completely free and open-source.

    No authentication required.
    """

    name = "openstreetmap"
    priority = 20  # Lower priority (less accurate but free)

    def __init__(self):
        """Initialize OSM provider."""
        self.base_url = "https://nominatim.openstreetmap.org"
        self.headers = {"User-Agent": "LocalLens/2.0"}

    def is_available(self) -> bool:
        """OSM is always available (free API, no auth)."""
        return True

    def search(
        self,
        query: str,
        city: Optional[str] = None,
        state: Optional[str] = None
    ) -> List[Location]:
        """
        Search for locations using OSM Nominatim API.

        Args:
            query: Location name (e.g., "Sector 17")
            city: Optional city filter
            state: Optional state filter

        Returns:
            List of Location objects (max 10)
        """
        try:
            # Construct search query
            search_parts = [query.strip()]
            if city:
                search_parts.append(city.strip())
            if state:
                search_parts.append(state.strip())
            search_parts.append("India")

            full_query = ", ".join(search_parts)

            logger.info(f"OSM search: {full_query}")

            # Call Nominatim API
            params = {
                "q": full_query,
                "format": "json",
                "addressdetails": 1,
                "limit": 10,
                "countrycodes": "in"  # Limit to India
            }

            response = requests.get(
                f"{self.base_url}/search",
                params=params,
                headers=self.headers,
                timeout=10
            )

            if response.status_code != 200:
                logger.error(f"OSM API error: {response.status_code}")
                return []

            results = response.json()

            # Normalize results
            locations = []
            for result in results:
                try:
                    loc = self._normalize_result(result)
                    locations.append(loc)
                except Exception as e:
                    logger.warning(f"Failed to normalize result: {e}")
                    continue

            logger.info(f"OSM found {len(locations)} results")
            return locations

        except requests.Timeout:
            logger.error("OSM API timeout")
            return []
        except Exception as e:
            logger.error(f"OSM search failed: {e}", exc_info=True)
            return []

    def get_location_details(self, location_id: str) -> LocationDetails:
        """
        Get details for an OSM node/way.

        Args:
            location_id: OSM location ID (format: "osm_123456")

        Returns:
            LocationDetails object

        Raises:
            ValueError: If location not found
        """
        try:
            # Extract OSM ID and normalize to uppercase
            raw_id = location_id.replace("osm_", "").upper()
            
            # Nominatim lookup requires prefix N, W, or R. Default to N (node) if missing.
            if len(raw_id) > 0 and raw_id[0] in ["N", "W", "R"]:
                osm_id = raw_id
            else:
                osm_id = f"N{raw_id}"

            logger.info(f"Fetching OSM details for {osm_id}")

            params = {
                "osm_ids": osm_id,
                "format": "json",
                "addressdetails": 1
            }

            response = requests.get(
                f"{self.base_url}/lookup",
                params=params,
                headers=self.headers,
                timeout=10
            )

            if response.status_code != 200:
                raise ValueError(f"OSM API error: {response.status_code}")

            results = response.json()

            if not results:
                raise ValueError(f"Location {location_id} not found")

            result = results[0]

            location = self._normalize_result(result)

            return LocationDetails(
                location_id=location_id,
                location=location,
                description=result.get("display_name"),
                types=result.get("type", "").split(","),
                metadata=result
            )

        except Exception as e:
            logger.error(f"Failed to get OSM location details: {e}")
            raise ValueError(f"Location {location_id} not found")

    def _normalize_result(self, result: Dict[str, Any]) -> Location:
        """
        Convert OSM Nominatim result to Location.

        Args:
            result: Raw result from Nominatim API

        Returns:
            Normalized Location object
        """
        address = result.get("address", {})

        # Extract components from address
        city = (
            address.get("city") or
            address.get("town") or
            address.get("village") or
            address.get("municipality")
        )

        state = address.get("state", "")
        pin_code = address.get("postcode")

        # Get location name and display name
        name = result.get("name", "Unknown")
        display_name = result.get("display_name", "")

        # Get OSM type and resolve prefix character
        osm_type = result.get("osm_type", "node")
        osm_type_char = osm_type[0].lower() if osm_type else "n"

        return Location(
            location_id=f"osm_{osm_type_char}{result['osm_id']}",
            name=name,
            formatted_address=display_name,
            city=city or "Unknown",
            state=state or "Unknown",
            pin_code=pin_code,
            latitude=float(result["lat"]),
            longitude=float(result["lon"]),
            provider="openstreetmap",
            confidence=0.85,
            country="India"
        )

    def get_cost_estimate(self, num_requests: int) -> float:
        """
        OSM Nominatim is completely free.

        Args:
            num_requests: Number of API calls

        Returns:
            $0.00 (free tier)
        """
        return 0.0
