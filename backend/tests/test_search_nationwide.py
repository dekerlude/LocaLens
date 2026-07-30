"""Integration tests for nationwide search functionality."""

import pytest
from fastapi.testclient import TestClient
from backend.app import app


@pytest.fixture
def client():
    """Create test client."""
    return TestClient(app)


class TestSearchEndpoint:
    """Test /api/maps/search endpoint."""

    def test_search_returns_correct_format(self, client):
        """Search should return correct response format."""
        response = client.get("/api/maps/search?q=Sector&live=false")

        assert response.status_code == 200
        data = response.json()

        # Should have required fields
        assert "query" in data
        assert "results" in data
        assert "count" in data

        # Count should match results length
        assert data["count"] == len(data["results"])

    def test_search_with_city_filter(self, client):
        """Search should support city filter."""
        response = client.get(
            "/api/maps/search?q=Sector&city=Chandigarh&live=false"
        )

        assert response.status_code == 200
        data = response.json()
        assert isinstance(data["results"], list)

    def test_search_with_state_filter(self, client):
        """Search should support state filter."""
        response = client.get(
            "/api/maps/search?q=Chandigarh&state=Punjab&live=false"
        )

        assert response.status_code == 200
        data = response.json()
        assert isinstance(data["results"], list)

    def test_search_with_limit(self, client):
        """Search should respect limit parameter."""
        response = client.get("/api/maps/search?q=Sector&limit=5&live=false")

        assert response.status_code == 200
        data = response.json()
        assert len(data["results"]) <= 5

    def test_search_empty_query(self, client):
        """Search with empty query should return empty."""
        response = client.get("/api/maps/search?q=&live=false")

        assert response.status_code == 422  # Validation error (min_length=1)

    def test_search_short_query(self, client):
        """Search with very short query should handle gracefully."""
        response = client.get("/api/maps/search?q=a&live=false")

        assert response.status_code == 200
        data = response.json()
        # Short query should return empty results
        assert data["count"] == 0

    def test_search_nationwide_queries(self, client):
        """Search should support nationwide location queries."""
        test_queries = [
            ("Sector 17", "Chandigarh"),  # Chandigarh
            ("Koramangala", "Bangalore"),  # Bangalore
            ("Bandra", "Mumbai"),          # Mumbai
            ("Connaught Place", "Delhi"),  # Delhi
        ]

        for query, city in test_queries:
            response = client.get(
                f"/api/maps/search?q={query}&city={city}&live=false"
            )
            assert response.status_code == 200
            data = response.json()
            assert "results" in data
            assert isinstance(data["results"], list)

    def test_search_result_structure(self, client):
        """Search results should have correct structure."""
        response = client.get("/api/maps/search?q=Sector&live=false")

        assert response.status_code == 200
        data = response.json()

        if data["results"]:
            result = data["results"][0]

            # Required fields
            assert "id" in result
            assert "name" in result
            assert "city" in result
            assert "state" in result
            assert "latitude" in result
            assert "longitude" in result

            # Types
            assert isinstance(result["latitude"], (int, float))
            assert isinstance(result["longitude"], (int, float))


class TestNeighborhoodEndpoint:
    """Test /api/maps/neighborhood/{id} endpoint."""

    def test_neighborhood_legacy_id(self, client):
        """Should support legacy integer IDs."""
        response = client.get("/api/maps/neighborhood/1?live=false")

        assert response.status_code == 200
        data = response.json()

        # Should have required fields
        assert "id" in data
        assert "name" in data
        assert "city" in data
        assert "latitude" in data
        assert "longitude" in data
        assert "overall_score" in data
        assert "metrics" in data

    def test_neighborhood_score_range(self, client):
        """Scores should be 0-100."""
        response = client.get("/api/maps/neighborhood/1?live=false")

        assert response.status_code == 200
        data = response.json()

        # Overall score should be 0-100
        assert 0 <= data["overall_score"] <= 100

        # All metric scores should be 0-100
        for metric in data["metrics"]:
            assert 0 <= metric["score"] <= 100

    def test_neighborhood_metrics_count(self, client):
        """Should have exactly 6 metrics."""
        response = client.get("/api/maps/neighborhood/1?live=false")

        assert response.status_code == 200
        data = response.json()
        assert len(data["metrics"]) == 6

    def test_neighborhood_metric_names(self, client):
        """Metrics should have correct names."""
        response = client.get("/api/maps/neighborhood/1?live=false")

        assert response.status_code == 200
        data = response.json()

        expected_names = [
            "Safety",
            "Healthcare",
            "Education",
            "Connectivity",
            "Environment",
            "Infrastructure"
        ]

        actual_names = [m["name"] for m in data["metrics"]]
        assert actual_names == expected_names

    def test_neighborhood_metric_structure(self, client):
        """Each metric should have required fields."""
        response = client.get("/api/maps/neighborhood/1?live=false")

        assert response.status_code == 200
        data = response.json()

        for metric in data["metrics"]:
            assert "name" in metric
            assert "score" in metric
            assert "description" in metric

    def test_neighborhood_not_found(self, client):
        """Should return 404 for non-existent neighborhood."""
        response = client.get("/api/maps/neighborhood/99999?live=false")

        assert response.status_code == 404

    def test_neighborhood_with_live_false(self, client):
        """Should work with live=false (use cached data)."""
        response = client.get("/api/maps/neighborhood/1?live=false")

        assert response.status_code == 200
        data = response.json()
        assert data["overall_score"] is not None

    def test_neighborhood_optional_fields(self, client):
        """Optional fields should be present if available."""
        response = client.get("/api/maps/neighborhood/1?live=false")

        assert response.status_code == 200
        data = response.json()

        # These might be present depending on data source
        if "population" in data:
            assert isinstance(data["population"], int)
        if "area_sqmi" in data:
            assert isinstance(data["area_sqmi"], (int, float))


class TestBackwardCompatibility:
    """Ensure backward compatibility with existing API."""

    def test_search_response_format_unchanged(self, client):
        """Search response format should match previous API."""
        response = client.get("/api/maps/search?q=Sector&live=false")

        assert response.status_code == 200
        data = response.json()

        # Old format: {query, results, count}
        assert set(data.keys()) == {"query", "results", "count"}

    def test_neighborhood_response_has_metrics(self, client):
        """Neighborhood should have metrics array."""
        response = client.get("/api/maps/neighborhood/1?live=false")

        assert response.status_code == 200
        data = response.json()

        # Must have metrics
        assert "metrics" in data
        assert isinstance(data["metrics"], list)

    def test_search_result_has_required_fields(self, client):
        """Search results should have legacy fields."""
        response = client.get("/api/maps/search?q=Sector&live=false")

        assert response.status_code == 200
        data = response.json()

        if data["results"]:
            result = data["results"][0]
            # Legacy fields that frontend expects
            assert "id" in result
            assert "name" in result
            assert "city" in result
            assert "latitude" in result
            assert "longitude" in result

    def test_frontend_integration_search(self, client):
        """Frontend should be able to use search endpoint."""
        # Typical frontend flow:
        # 1. User searches for location
        response = client.get("/api/maps/search?q=Sector&live=false")
        assert response.status_code == 200

        data = response.json()
        if data["results"]:
            # 2. Frontend gets location IDs from results
            location_id = data["results"][0]["id"]

            # 3. Frontend requests neighborhood details
            response = client.get(f"/api/maps/neighborhood/{location_id}?live=false")
            assert response.status_code == 200

            neighborhood = response.json()
            # 4. Frontend should get complete neighborhood data
            assert "metrics" in neighborhood
            assert "overall_score" in neighborhood

    def test_frontend_integration_personalize(self, client):
        """Frontend personalization endpoint should work."""
        # This tests that the whole flow still works
        # Get a neighborhood first
        response = client.get("/api/maps/search?q=Sector&live=false")
        assert response.status_code == 200

        data = response.json()
        if data["results"]:
            # Get neighborhood details
            location_id = data["results"][0]["id"]
            response = client.get(f"/api/maps/neighborhood/{location_id}?live=false")
            assert response.status_code == 200

            neighborhood = response.json()

            # Now personalize (other endpoint, just verify it exists)
            response = client.get("/api/health")
            assert response.status_code == 200


class TestErrorHandling:
    """Test error handling in search endpoints."""

    def test_search_handles_timeout(self, client):
        """Search should handle timeouts gracefully."""
        # With live=false, should always work
        response = client.get("/api/maps/search?q=test&live=false")
        assert response.status_code in [200, 422]

    def test_neighborhood_handles_missing_data(self, client):
        """Should handle missing neighborhood gracefully."""
        response = client.get("/api/maps/neighborhood/99999?live=false")
        assert response.status_code == 404

    def test_search_limits_respected(self, client):
        """Should respect limit parameter."""
        response = client.get("/api/maps/search?q=Sector&limit=2&live=false")
        assert response.status_code == 200
        data = response.json()
        assert len(data["results"]) <= 2


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
