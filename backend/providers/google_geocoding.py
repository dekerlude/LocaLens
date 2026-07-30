"""Google Maps Geocoding API provider."""

import os
import logging
import requests
from typing import List, Optional, Dict, Any
from .base import DataProvider, Location, LocationDetails

logger = logging.getLogger(__name__)


class GoogleGeocoder(DataProvider):
    """
    Google Maps Geocoding API provider.

    Provides accurate geocoding for Indian locations using Google's
    authoritative location database.

    Requires: GOOGLE_API_KEY environment variable
    """

    name = "google_geocoding"
    priority = 10  # Higher priority (most accurate)

    def __init__(self):
        """Initialize Google Geocoder with API key."""
        self.api_key = os.getenv("GOOGLE_API_KEY")
        if not self.api_key:
            logger.warning("GOOGLE_API_KEY not set - Google Geocoder disabled")
            self._available = False
        else:
            self._available = True
        self.base_url = "https://maps.googleapis.com/maps/api/geocode/json"

    def is_available(self) -> bool:
        """Check if Google API key is configured."""
        return self._available

    def search(
        self,
        query: str,
        city: Optional[str] = None,
        state: Optional[str] = None
    ) -> List[Location]:
        """
        Search for locations using Google Geocoding API.

        Args:
            query: Location name (e.g., "Sector 17")
            city: Optional city filter
            state: Optional state filter

        Returns:
            List of Location objects (max 10)
        """
        if not self.is_available():
            logger.warning("Google Geocoder not available")
            return []

        try:
            # Construct search query
            search_parts = [query.strip()]
            if city:
                search_parts.append(city.strip())
            if state:
                search_parts.append(state.strip())
            search_parts.append("India")

            full_query = ", ".join(search_parts)

            logger.info(f"Google search: {full_query}")

            # Call Google API
            params = {
                "address": full_query,
                "key": self.api_key,
                "region": "in"  # Bias results to India
            }

            response = requests.get(
                self.base_url,
                params=params,
                timeout=10
            )

            if response.status_code != 200:
                logger.error(f"Google API error: {response.status_code}")
                return []

            data = response.json()

            if data.get("status") != "OK":
                logger.debug(f"Google API status: {data.get('status')}")
                return []

            # Normalize results
            results = []
            for result in data.get("results", []):
                try:
                    loc = self._normalize_result(result)
                    results.append(loc)
                except Exception as e:
                    logger.warning(f"Failed to normalize result: {e}")
                    continue

            logger.info(f"Google found {len(results)} results")
            return results[:10]  # Return top 10

        except requests.Timeout:
            logger.error("Google API timeout")
            return []
        except Exception as e:
            logger.error(f"Google search failed: {e}", exc_info=True)
            return []

    def get_location_details(self, location_id: str) -> LocationDetails:
        """
        Get details for a Google place ID.

        Args:
            location_id: Google location ID (format: "goog_ChIJ...")

        Returns:
            LocationDetails object

        Raises:
            ValueError: If location not found
        """
        if not self.is_available():
            raise ValueError("Google Geocoder not available")

        try:
            # Extract place_id
            place_id = location_id.replace("goog_", "")

            logger.info(f"Fetching Google details for {place_id}")

            params = {
                "place_id": place_id,
                "key": self.api_key
            }

            response = requests.get(
                "https://maps.googleapis.com/maps/api/place/details/json",
                params=params,
                timeout=10
            )

            if response.status_code != 200:
                raise ValueError(f"Google API error: {response.status_code}")

            data = response.json()

            if data.get("status") != "OK":
                raise ValueError(f"Google API error: {data.get('status')}")

            result = data["result"]

            location = self._normalize_result(result)

            return LocationDetails(
                location_id=location_id,
                location=location,
                description=result.get("formatted_address"),
                types=result.get("types", []),
                metadata=result
            )

        except Exception as e:
            logger.error(f"Failed to get Google location details: {e}")
            raise ValueError(f"Location {location_id} not found")

    def _normalize_result(self, result: Dict[str, Any]) -> Location:
        """
        Convert Google geocoding result to Location.

        Args:
            result: Raw result from Google Geocoding API

        Returns:
            Normalized Location object
        """
        address_components = result.get("address_components", [])

        # Extract address components
        city = self._extract_component(address_components, "locality")
        state = self._extract_component(
            address_components,
            "administrative_area_level_1"
        )
        pin_code = self._extract_component(address_components, "postal_code")

        # Get location name (first part of formatted address)
        formatted_address = result.get("formatted_address", "")
        name = formatted_address.split(",")[0] if formatted_address else "Unknown"

        # Get coordinates
        geometry = result.get("geometry", {})
        location_coords = geometry.get("location", {})
        latitude = location_coords.get("lat", 0.0)
        longitude = location_coords.get("lng", 0.0)

        return Location(
            location_id=f"goog_{result.get('place_id', '')}",
            name=name,
            formatted_address=formatted_address,
            city=city or "Unknown",
            state=state or "Unknown",
            pin_code=pin_code,
            latitude=latitude,
            longitude=longitude,
            provider="google_geocoding",
            confidence=0.95,
            country="India"
        )

    @staticmethod
    def _extract_component(
        components: List[Dict[str, Any]],
        component_type: str
    ) -> Optional[str]:
        """
        Extract a component value by type.

        Args:
            components: List of address components
            component_type: Type to search for

        Returns:
            Long name of the component, or None
        """
        for comp in components:
            if component_type in comp.get("types", []):
                return comp.get("long_name")
        return None

    def get_cost_estimate(self, num_requests: int) -> float:
        """
        Estimate Google API cost.

        Current Google Geocoding pricing:
        - $0.005 per geocoding request
        - $0.0035 per place details request

        Args:
            num_requests: Number of API calls

        Returns:
            Estimated cost in USD
        """
        return num_requests * 0.005
