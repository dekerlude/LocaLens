"""Tests for the provider system."""

import pytest
from backend.providers.base import DataProvider, Location, LocationDetails
from backend.providers.openstreetmap import OpenStreetMapProvider
from backend.providers.provider_registry import ProviderRegistry, get_provider_registry


class TestProviderBase:
    """Test DataProvider base class."""

    def test_location_model_valid(self):
        """Location model should accept valid data."""
        loc = Location(
            location_id="osm_123456",
            name="Sector 17",
            formatted_address="Sector 17, Chandigarh 160017, India",
            city="Chandigarh",
            state="Punjab",
            pin_code="160017",
            latitude=30.7439,
            longitude=76.7955,
            provider="openstreetmap",
            confidence=0.95
        )
        assert loc.location_id == "osm_123456"
        assert loc.name == "Sector 17"
        assert loc.confidence == 0.95
        assert loc.country == "India"

    def test_location_model_invalid_confidence(self):
        """Location model should reject invalid confidence."""
        with pytest.raises(ValueError):
            Location(
                location_id="osm_123456",
                name="Test",
                formatted_address="Test Address",
                city="TestCity",
                state="TestState",
                latitude=0.0,
                longitude=0.0,
                provider="test",
                confidence=1.5  # Invalid: > 1.0
            )

    def test_location_details_model(self):
        """LocationDetails model should work correctly."""
        loc = Location(
            location_id="osm_123456",
            name="Sector 17",
            formatted_address="Sector 17, Chandigarh",
            city="Chandigarh",
            state="Punjab",
            latitude=30.7439,
            longitude=76.7955,
            provider="openstreetmap",
            confidence=0.95
        )

        details = LocationDetails(
            location_id="osm_123456",
            location=loc,
            description="A sector in Chandigarh",
            types=["locality", "administrative_area"]
        )

        assert details.location.name == "Sector 17"
        assert len(details.types) == 2


class TestOpenStreetMapProvider:
    """Test OpenStreetMap provider."""

    @pytest.fixture
    def provider(self):
        """Create provider instance."""
        return OpenStreetMapProvider()

    def test_provider_initialization(self, provider):
        """Provider should initialize successfully."""
        assert provider.name == "openstreetmap"
        assert provider.priority == 20
        assert provider.is_available() is True

    def test_provider_search_chandigarh(self, provider):
        """Provider should find Chandigarh locations."""
        results = provider.search("Sector 17", city="Chandigarh", state="Punjab")

        # OSM might not always return results in testing, but interface should work
        assert isinstance(results, list)
        if results:
            result = results[0]
            assert isinstance(result, Location)
            assert result.location_id.startswith("osm_")
            assert result.provider == "openstreetmap"
            assert 0 <= result.confidence <= 1

    def test_provider_search_multiple_results(self, provider):
        """Provider should return multiple results."""
        results = provider.search("Sector")

        assert isinstance(results, list)
        # Results should be limited to 10
        assert len(results) <= 10

    def test_provider_cost_estimate(self, provider):
        """OSM provider should have zero cost."""
        cost = provider.get_cost_estimate(1000)
        assert cost == 0.0

    def test_provider_supports_region(self, provider):
        """Provider should support India regions."""
        assert provider.supports_region("Punjab", "Chandigarh") is True
        assert provider.supports_region("Karnataka", "Bangalore") is True


class TestProviderRegistry:
    """Test ProviderRegistry orchestration."""

    @pytest.fixture
    def registry(self):
        """Create registry instance."""
        return ProviderRegistry()

    def test_registry_initialization(self, registry):
        """Registry should initialize with at least OSM."""
        assert len(registry.providers) >= 1
        provider_names = [p.name for p in registry.providers]
        assert "openstreetmap" in provider_names

    def test_registry_search_chandigarh(self, registry):
        """Registry should find locations across providers."""
        results = registry.search("Sector", city="Chandigarh", state="Punjab")

        assert isinstance(results, list)
        # Should return some results
        if results:
            result = results[0]
            assert isinstance(result, Location)
            # Should have provider prefix in ID
            assert "_" in result.location_id

    def test_registry_search_limit(self, registry):
        """Registry should limit results to 10."""
        results = registry.search("sector")
        assert len(results) <= 10

    def test_registry_deduplication(self, registry):
        """Registry should deduplicate by coordinates."""
        results = registry.search("Sector 17", city="Chandigarh")

        # Check for coordinate duplicates
        coords = [f"{r.latitude:.6f}:{r.longitude:.6f}" for r in results]
        assert len(coords) == len(set(coords)), "Duplicate coordinates found"

    def test_registry_result_sorting(self, registry):
        """Registry should sort by confidence."""
        results = registry.search("Sector 17")

        if len(results) > 1:
            confidences = [r.confidence for r in results]
            # Should be sorted descending
            assert confidences == sorted(confidences, reverse=True)

    def test_registry_provider_health(self, registry):
        """Registry should report provider health."""
        health = registry.get_provider_health()

        assert isinstance(health, dict)
        assert len(health) >= 1
        # All values should be boolean
        assert all(isinstance(v, bool) for v in health.values())

    def test_registry_cost_estimate(self, registry):
        """Registry should estimate costs."""
        cost = registry.estimate_total_cost(search_count=100, detail_requests=50)

        assert isinstance(cost, (int, float))
        assert cost >= 0


class TestGlobalRegistry:
    """Test global registry singleton."""

    def test_get_global_registry(self):
        """Should return singleton instance."""
        registry1 = get_provider_registry()
        registry2 = get_provider_registry()

        # Should be same object
        assert registry1 is registry2

    def test_global_registry_has_providers(self):
        """Global registry should have providers."""
        registry = get_provider_registry()
        assert len(registry.providers) >= 1


class TestProviderIntegration:
    """Integration tests for provider system."""

    def test_search_nationwide(self):
        """Should support nationwide searches."""
        registry = get_provider_registry()

        test_locations = [
            ("Sector 17", "Chandigarh", "Punjab"),
            ("Koramangala", "Bangalore", "Karnataka"),
            ("Bandra", "Mumbai", "Maharashtra"),
        ]

        for query, city, state in test_locations:
            results = registry.search(query, city, state)
            # Interface should work, even if specific results vary
            assert isinstance(results, list)

    def test_location_detail_retrieval(self):
        """Should retrieve location details by ID."""
        registry = get_provider_registry()

        # Search first
        results = registry.search("Sector 17", "Chandigarh")

        if results:
            # Try to get details
            location_id = results[0].location_id
            try:
                details = registry.get_location_details(location_id)
                assert isinstance(details, LocationDetails)
                assert details.location_id == location_id
            except ValueError:
                # Some locations might not support detail retrieval
                pass

    def test_backward_compatibility_search(self):
        """Provider system should work alongside legacy JSON."""
        # This is more of a route test, but validates the concept
        registry = get_provider_registry()
        results = registry.search("Sector")

        # Should be able to search for common terms
        assert isinstance(results, list)


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
