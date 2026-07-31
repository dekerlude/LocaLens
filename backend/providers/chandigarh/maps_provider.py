import os
import logging
from typing import Optional, Dict, Any
from backend.cache.cache_service import get_cached_data, set_cached_data

logger = logging.getLogger(__name__)

class MapsProvider:
    """Provides interactive map URLs (Google Maps / OpenStreetMap fallback) for neighborhood profiles."""

    def __init__(self):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        self.cache_ttl = 86400  # Map configurations change rarely, cache for 24 hours

    def get_map_details(self, latitude: float, longitude: float, name: str) -> Dict[str, Any]:
        """Generate map configuration, embedding, and geocoding details."""
        cache_key = f"map_details_{latitude}_{longitude}"
        
        # Check cache
        cached_map = get_cached_data(cache_key)
        if cached_map:
            return cached_map

        # Base structure
        q_param = f"{latitude},{longitude}"
        if name:
            q_param = f"{name}, Chandigarh"

        # Determine embed URL
        if self.api_key:
            # Google Maps Embed API
            embed_url = f"https://www.google.com/maps/embed/v1/place?key={self.api_key}&q={q_param}&zoom=15"
            provider = "google"
        else:
            # OpenStreetMap Embed Fallback
            bbox = f"{longitude-0.015},{latitude-0.01},{longitude+0.015},{latitude+0.01}"
            embed_url = f"https://www.openstreetmap.org/export/embed.html?bbox={bbox}&layer=mapnik&marker={latitude},{longitude}"
            provider = "openstreetmap"

        map_data = {
            "latitude": latitude,
            "longitude": longitude,
            "embed_url": embed_url,
            "provider": provider,
            "zoom": 15,
            "google_maps_url": f"https://www.google.com/maps/search/?api=1&query={latitude},{longitude}"
        }

        # Cache data
        set_cached_data(
            provider="maps_provider",
            cache_key=cache_key,
            data=map_data,
            ttl_seconds=self.cache_ttl
        )

        return map_data
