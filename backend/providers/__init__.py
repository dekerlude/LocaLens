"""
Provider abstraction layer for nationwide location data.

This module provides a pluggable system for searching and fetching location data
from multiple sources (Google Maps, OpenStreetMap, etc.).

Main exports:
- DataProvider: Abstract base class for all providers
- Location: Normalized location result schema
- LocationDetails: Extended location information
- ProviderRegistry: Orchestrates all providers
- get_provider_registry: Get or create global registry singleton
"""

from .base import DataProvider, Location, LocationDetails
from .provider_registry import ProviderRegistry, get_provider_registry

__all__ = [
    "DataProvider",
    "Location",
    "LocationDetails",
    "ProviderRegistry",
    "get_provider_registry",
]
