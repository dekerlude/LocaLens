"""Abstract base class for all data providers."""

from abc import ABC, abstractmethod
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime


class Location(BaseModel):
    """Normalized location result from any provider."""

    location_id: str = Field(
        description="Unique ID (e.g., 'osm_123456' or 'goog_ChIJ...')"
    )
    name: str = Field(description="Location name (e.g., 'Sector 17')")
    formatted_address: str = Field(
        description="Full formatted address"
    )
    city: str = Field(description="City name")
    state: str = Field(description="State name")
    pin_code: Optional[str] = Field(None, description="PIN/Postal code")
    latitude: float = Field(description="Latitude coordinate")
    longitude: float = Field(description="Longitude coordinate")
    provider: str = Field(description="Which provider returned this")
    confidence: float = Field(
        ge=0.0,
        le=1.0,
        description="Confidence score 0-1"
    )
    country: str = Field(default="India", description="Country name")

    class Config:
        json_schema_extra = {
            "example": {
                "location_id": "osm_123456",
                "name": "Sector 17",
                "formatted_address": "Sector 17, Chandigarh 160017, India",
                "city": "Chandigarh",
                "state": "Punjab",
                "pin_code": "160017",
                "latitude": 30.7439,
                "longitude": 76.7955,
                "provider": "openstreetmap",
                "confidence": 0.95,
                "country": "India"
            }
        }


class LocationDetails(BaseModel):
    """Extended details for a single location."""

    location_id: str
    location: Location
    description: Optional[str] = Field(None, description="Extended description")
    types: List[str] = Field(
        default_factory=list,
        description="Location types (e.g., 'locality', 'administrative_area')"
    )
    boundaries: Optional[Dict[str, Any]] = Field(
        None,
        description="GIS boundaries if available"
    )
    metadata: Dict[str, Any] = Field(
        default_factory=dict,
        description="Provider-specific metadata"
    )


class DataProvider(ABC):
    """
    Abstract base class for all location data providers.

    All providers must implement these methods to work with the LocalLens system.
    """

    name: str = "base_provider"
    priority: int = 100  # 0 = highest priority, 100 = lowest

    @abstractmethod
    def search(
        self,
        query: str,
        city: Optional[str] = None,
        state: Optional[str] = None
    ) -> List[Location]:
        """
        Search for locations by name/query.

        Args:
            query: Search query (e.g., "Sector 17")
            city: Optional city filter
            state: Optional state filter

        Returns:
            List of Location objects (max 10)
        """
        pass

    @abstractmethod
    def get_location_details(self, location_id: str) -> LocationDetails:
        """
        Get detailed information for a specific location.

        Args:
            location_id: The location ID in provider format (e.g., "osm_123456")

        Returns:
            LocationDetails object with extended information

        Raises:
            ValueError: If location not found
        """
        pass

    def is_available(self) -> bool:
        """
        Check if provider is available/healthy.

        Returns:
            True if provider can be used, False otherwise
        """
        return True

    def supports_region(self, state: str, city: Optional[str] = None) -> bool:
        """
        Check if provider covers a specific region.

        Args:
            state: State name
            city: Optional city name

        Returns:
            True if provider supports this region, False otherwise
        """
        return True  # Default: global coverage

    def get_cost_estimate(self, num_requests: int) -> float:
        """
        Estimate cost for a number of requests.

        Args:
            num_requests: Number of API calls

        Returns:
            Estimated cost in USD
        """
        return 0.0  # Override in subclasses

    def __repr__(self) -> str:
        return f"{self.__class__.__name__}(name='{self.name}', priority={self.priority})"
