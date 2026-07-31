"""Provider registry and orchestration."""

import logging
from typing import List, Optional, Dict, Tuple
from .base import DataProvider, Location, LocationDetails
from .google_geocoding import GoogleGeocoder
from .openstreetmap import OpenStreetMapProvider
from .chandigarh_provider import ChandigarhProvider

logger = logging.getLogger(__name__)


class ProviderRegistry:
    """
    Registry and orchestrator for all data providers.

    Manages:
    - Provider initialization and health checks
    - Fallback when a provider fails
    - Result deduplication
    - Cost tracking
    """

    def __init__(self):
        """Initialize provider registry."""
        self.providers: List[DataProvider] = []
        self._initialize_providers()

    def _initialize_providers(self):
        """Initialize providers in priority order."""
        logger.info("Initializing providers...")

        # Add Chandigarh Provider first (priority 5, local database and fuzzy matching)
        try:
            chd = ChandigarhProvider()
            self.providers.append(chd)
            logger.info(f"✓ Chandigarh Provider initialized (priority {chd.priority})")
        except Exception as e:
            logger.warning(f"Chandigarh Provider initialization failed: {e}")

        # Try Google first (most accurate, requires API key)
        try:
            google = GoogleGeocoder()
            if google.is_available():
                self.providers.append(google)
                logger.info(f"✓ Google Geocoder initialized (priority {google.priority})")
            else:
                logger.info("✗ Google API key not configured - skipping")
        except Exception as e:
            logger.warning(f"Google Geocoder initialization failed: {e}")

        # Always add OSM (free fallback)
        try:
            osm = OpenStreetMapProvider()
            self.providers.append(osm)
            logger.info(f"✓ OpenStreetMap initialized (priority {osm.priority})")
        except Exception as e:
            logger.warning(f"OpenStreetMap initialization failed: {e}")

        # Sort by priority (lower number = higher priority)
        self.providers.sort(key=lambda p: p.priority)

        if not self.providers:
            logger.error("❌ No providers available!")
        else:
            logger.info(f"✓ {len(self.providers)} providers ready")

    def search(
        self,
        query: str,
        city: Optional[str] = None,
        state: Optional[str] = None
    ) -> List[Location]:
        """
        Search across all available providers.

        Strategy:
        1. Try each provider in priority order
        2. Collect all results
        3. Deduplicate by coordinates
        4. Sort by confidence
        5. Return top 10

        Args:
            query: Search query (e.g., "Sector 17")
            city: Optional city filter
            state: Optional state filter

        Returns:
            List of Location objects (max 10), deduplicated and sorted
        """
        if not self.providers:
            logger.error("No providers available")
            return []

        results: Dict[str, Location] = {}  # Deduplicate by coordinate key
        providers_tried = 0
        providers_succeeded = 0

        for provider in self.providers:
            # Only use the local Chandigarh provider to restrict searches to the local database
            if provider.name != "chandigarh":
                continue

            providers_tried += 1

            if not provider.is_available():
                logger.debug(f"Provider {provider.name} not available")
                continue

            try:
                logger.debug(f"Searching with {provider.name}...")
                locations = provider.search(query, city, state)

                if locations:
                    providers_succeeded += 1

                # Deduplicate by coordinate
                for loc in locations:
                    # Use coordinates as dedup key (rounded to 6 decimals)
                    coord_key = f"{loc.latitude:.6f}:{loc.longitude:.6f}"

                    # Keep result with higher confidence
                    if (coord_key not in results or
                        loc.confidence > results[coord_key].confidence):
                        results[coord_key] = loc

                logger.debug(f"{provider.name} returned {len(locations)} results")

            except Exception as e:
                logger.warning(f"Provider {provider.name} failed: {e}")
                continue

        # Sort by confidence (highest first)
        sorted_results = sorted(
            results.values(),
            key=lambda x: x.confidence,
            reverse=True
        )

        logger.info(
            f"Search completed: {len(sorted_results)} unique results "
            f"({providers_succeeded}/{providers_tried} providers succeeded)"
        )

        return sorted_results[:10]  # Return top 10

    def get_location_details(self, location_id: str) -> LocationDetails:
        """
        Get details for a location.

        Uses the provider that originally found the location
        based on the location_id prefix.

        Args:
            location_id: Location ID (format: "provider_id", e.g., "osm_123456")

        Returns:
            LocationDetails object

        Raises:
            ValueError: If location not found in any provider
        """
        try:
            # Handle legacy numeric IDs by defaulting to OpenStreetMap
            if location_id.isdigit():
                location_id = f"osm_{location_id}"

            # Extract provider name from location_id
            parts = location_id.split("_", 1)
            if len(parts) != 2:
                raise ValueError(f"Invalid location_id format: {location_id}")

            provider_prefix, provider_id = parts

            # Map prefix to provider names
            prefix_map = {
                "osm": "openstreetmap",
                "goog": "google_geocoding",
                "chd": "chandigarh"
            }
            target_provider = prefix_map.get(provider_prefix, provider_prefix)

            # Find matching provider
            for provider in self.providers:
                if provider.name == target_provider:
                    try:
                        logger.debug(
                            f"Fetching details from {provider.name} "
                            f"for {location_id}"
                        )
                        details = provider.get_location_details(location_id)
                        logger.debug(f"Successfully fetched {location_id}")
                        return details
                    except ValueError as e:
                        logger.warning(
                            f"Provider {provider.name} couldn't fetch "
                            f"{location_id}: {e}"
                        )
                        continue

            raise ValueError(
                f"Location {location_id} not found in any provider"
            )

        except Exception as e:
            logger.error(f"Failed to get location details for {location_id}: {e}")
            raise

    def get_provider_health(self) -> Dict[str, bool]:
        """
        Get health status of all providers.

        Returns:
            Dictionary mapping provider names to availability status
        """
        health = {}
        for provider in self.providers:
            try:
                health[provider.name] = provider.is_available()
            except Exception as e:
                logger.warning(f"Health check failed for {provider.name}: {e}")
                health[provider.name] = False
        return health

    def estimate_total_cost(self, search_count: int, detail_requests: int) -> float:
        """
        Estimate total API cost for searches and detail requests.

        Args:
            search_count: Number of search queries
            detail_requests: Number of detail requests

        Returns:
            Estimated cost in USD
        """
        total_cost = 0.0
        for provider in self.providers:
            if provider.is_available():
                provider_cost = provider.get_cost_estimate(search_count)
                total_cost += provider_cost
                logger.debug(f"{provider.name} estimated cost: ${provider_cost}")
        return total_cost

    def __repr__(self) -> str:
        provider_list = ", ".join(p.name for p in self.providers)
        return f"ProviderRegistry({provider_list})"


# Global registry instance (initialized lazily)
_registry: Optional[ProviderRegistry] = None


def get_provider_registry() -> ProviderRegistry:
    """
    Get or create the global provider registry.

    Returns:
        ProviderRegistry singleton instance
    """
    global _registry
    if _registry is None:
        logger.info("Creating global provider registry...")
        _registry = ProviderRegistry()
    return _registry
