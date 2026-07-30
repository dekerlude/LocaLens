#!/usr/bin/env python3
"""
Comprehensive endpoint verification script.
Tests all API endpoints to ensure they work correctly.
"""

import asyncio
import json
import sys
from pathlib import Path

# Add parent directory to path so we can import backend modules
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from fastapi.testclient import TestClient
from backend.app import app


def test_health_check():
    """Test GET /health"""
    with TestClient(app) as client:
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}
    print("[OK] Health check passed")


def test_search_endpoint():
    """Test GET /api/maps/search"""
    with TestClient(app) as client:
        # Test valid search
        response = client.get("/api/maps/search?q=Sector")
        assert response.status_code == 200
        data = response.json()
        assert "query" in data
        assert "results" in data
        assert "count" in data
        assert len(data["results"]) > 0
        print(f"[OK] Search endpoint passed - found {data['count']} results for 'Sector'")

        # Test case insensitive
        response = client.get("/api/maps/search?q=sector")
        assert response.status_code == 200
        assert response.json()["count"] > 0
        print("[OK] Case-insensitive search passed")

        # Test missing query parameter
        response = client.get("/api/maps/search")
        assert response.status_code == 422  # Validation error
        print("[OK] Missing query parameter validation passed")

        # Test no results
        response = client.get("/api/maps/search?q=nonexistent123xyz")
        assert response.status_code == 200
        assert response.json()["count"] == 0
        print("[OK] Empty results handling passed")


def test_neighborhood_endpoint():
    """Test GET /api/maps/neighborhood/{id}"""
    with TestClient(app) as client:
        # Test valid neighborhood
        response = client.get("/api/maps/neighborhood/1")
        assert response.status_code == 200
        data = response.json()

        # Verify response structure
        assert "id" in data
        assert "name" in data
        assert "city" in data
        assert "state" in data
        assert "latitude" in data
        assert "longitude" in data
        assert "population" in data
        assert "area_sqmi" in data
        assert "overall_score" in data
        assert "metrics" in data

        # Verify metrics structure
        assert len(data["metrics"]) == 6
        metric_names = [m["name"] for m in data["metrics"]]
        expected_metrics = ["Safety", "Healthcare", "Education", "Connectivity", "Environment", "Infrastructure"]
        assert metric_names == expected_metrics, f"Expected {expected_metrics}, got {metric_names}"

        # Verify metric scores
        for metric in data["metrics"]:
            assert "name" in metric
            assert "score" in metric
            assert "description" in metric
            assert 0 <= metric["score"] <= 100

        print(f"[OK] Neighborhood endpoint passed - retrieved {data['name']}")

        # Test not found
        response = client.get("/api/maps/neighborhood/9999")
        assert response.status_code == 404
        print("[OK] Neighborhood not found handling passed")


def test_personalize_endpoint():
    """Test POST /personalize"""
    with TestClient(app) as client:
        # Valid personalization request
        payload = {
            "neighborhood_id": 1,
            "priorities": [
                "Safety & Crime",
                "Schools",
                "Healthcare",
                "Environment & Air Quality",
                "Public Transport"
            ]
        }
        response = client.post("/personalize", json=payload)
        assert response.status_code == 200
        data = response.json()

        # Verify response structure
        assert "personalizedScore" in data
        assert "factorBreakdown" in data
        assert "strongestFactors" in data
        assert "weakestFactors" in data

        # Verify personalized score is 0-100
        assert 0 <= data["personalizedScore"] <= 100

        # Verify factor breakdown has all 10 factors
        assert len(data["factorBreakdown"]) == 10
        for factor, score in data["factorBreakdown"].items():
            assert 0 <= score <= 100

        # Verify strongest and weakest factors
        assert len(data["strongestFactors"]) == 3
        assert len(data["weakestFactors"]) == 3

        print(f"[OK] Personalize endpoint passed - score: {data['personalizedScore']}")

        # Test invalid priorities (wrong count)
        payload_invalid = {
            "neighborhood_id": 1,
            "priorities": ["Safety & Crime", "Schools"]
        }
        response = client.post("/personalize", json=payload_invalid)
        assert response.status_code == 422
        print("[OK] Invalid priorities count validation passed")

        # Test duplicate priorities
        payload_duplicate = {
            "neighborhood_id": 1,
            "priorities": [
                "Safety & Crime",
                "Safety & Crime",
                "Schools",
                "Healthcare",
                "Environment & Air Quality"
            ]
        }
        response = client.post("/personalize", json=payload_duplicate)
        assert response.status_code == 422
        print("[OK] Duplicate priorities validation passed")

        # Test neighborhood not found
        payload_no_neighborhood = {
            "neighborhood_id": 9999,
            "priorities": [
                "Safety & Crime",
                "Schools",
                "Healthcare",
                "Environment & Air Quality",
                "Public Transport"
            ]
        }
        response = client.post("/personalize", json=payload_no_neighborhood)
        assert response.status_code == 404
        print("[OK] Neighborhood not found validation passed")


def test_summary_endpoint():
    """Test POST /summary"""
    with TestClient(app) as client:
        # First, get personalization data
        personalize_payload = {
            "neighborhood_id": 1,
            "priorities": [
                "Safety & Crime",
                "Schools",
                "Healthcare",
                "Environment & Air Quality",
                "Public Transport"
            ]
        }
        personalize_response = client.post("/personalize", json=personalize_payload)
        assert personalize_response.status_code == 200
        personalize_data = personalize_response.json()

        # Now test summary endpoint
        summary_payload = {
            "neighborhood_id": 1,
            "priorities": personalize_payload["priorities"],
            "personalizedScore": personalize_data["personalizedScore"],
            "factorBreakdown": personalize_data["factorBreakdown"]
        }

        response = client.post("/summary", json=summary_payload)
        assert response.status_code == 200
        data = response.json()

        # Verify response structure
        assert "summary" in data
        assert len(data["summary"]) > 0
        assert isinstance(data["summary"], str)

        print(f"[OK] Summary endpoint passed - generated {len(data['summary'])} character summary")

        # Test missing factor breakdown
        payload_missing = {
            "neighborhood_id": 1,
            "priorities": personalize_payload["priorities"],
            "personalizedScore": 75.0,
            "factorBreakdown": {}
        }
        response = client.post("/summary", json=payload_missing)
        assert response.status_code == 400
        print("[OK] Missing factor breakdown validation passed")

        # Test neighborhood not found
        payload_no_neighborhood = {
            "neighborhood_id": 9999,
            "priorities": personalize_payload["priorities"],
            "personalizedScore": 75.0,
            "factorBreakdown": personalize_data["factorBreakdown"]
        }
        response = client.post("/summary", json=payload_no_neighborhood)
        assert response.status_code == 404
        print("[OK] Neighborhood not found validation passed")


def test_full_workflow():
    """Test the complete user workflow"""
    with TestClient(app) as client:
        # Step 1: Search
        search_response = client.get("/api/maps/search?q=Sector")
        assert search_response.status_code == 200
        search_results = search_response.json()
        assert len(search_results["results"]) > 0
        neighborhood_id = search_results["results"][0]["id"]
        print(f"[OK] Step 1: Search found neighborhood ID {neighborhood_id}")

        # Step 2: Get neighborhood details
        neighborhood_response = client.get(f"/api/maps/neighborhood/{neighborhood_id}")
        assert neighborhood_response.status_code == 200
        neighborhood = neighborhood_response.json()
        print(f"[OK] Step 2: Retrieved {neighborhood['name']} with score {neighborhood['overall_score']}")

        # Step 3: Personalize
        personalize_payload = {
            "neighborhood_id": neighborhood_id,
            "priorities": [
                "Safety & Crime",
                "Schools",
                "Healthcare",
                "Environment & Air Quality",
                "Public Transport"
            ]
        }
        personalize_response = client.post("/personalize", json=personalize_payload)
        assert personalize_response.status_code == 200
        personalized = personalize_response.json()
        print(f"[OK] Step 3: Personalized score = {personalized['personalizedScore']}")

        # Step 4: Generate summary
        summary_payload = {
            "neighborhood_id": neighborhood_id,
            "priorities": personalize_payload["priorities"],
            "personalizedScore": personalized["personalizedScore"],
            "factorBreakdown": personalized["factorBreakdown"]
        }
        summary_response = client.post("/summary", json=summary_payload)
        assert summary_response.status_code == 200
        summary = summary_response.json()
        print(f"[OK] Step 4: Generated AI summary ({len(summary['summary'])} characters)")

        print("\n[OK] Full workflow completed successfully!")


def main():
    print("=" * 60)
    print("LocalLens Backend Endpoint Verification")
    print("=" * 60)
    print()

    try:
        print("Testing Health Check...")
        test_health_check()
        print()

        print("Testing Search Endpoint...")
        test_search_endpoint()
        print()

        print("Testing Neighborhood Endpoint...")
        test_neighborhood_endpoint()
        print()

        print("Testing Personalization Endpoint...")
        test_personalize_endpoint()
        print()

        print("Testing Summary Endpoint...")
        test_summary_endpoint()
        print()

        print("Testing Full Workflow...")
        test_full_workflow()
        print()

        print("=" * 60)
        print("[OK] ALL TESTS PASSED!")
        print("=" * 60)
        return 0

    except AssertionError as e:
        print(f"\n✗ TEST FAILED: {str(e)}")
        import traceback
        traceback.print_exc()
        return 1
    except Exception as e:
        print(f"\n✗ ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return 1


if __name__ == "__main__":
    exit(main())
