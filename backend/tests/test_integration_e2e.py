#!/usr/bin/env python3
"""
End-to-end integration test for LocalLens application.
Tests the complete user flow from search to personalized score and AI summary.
"""

import subprocess
import time
import requests
import json
import sys

BASE_URL = "http://localhost:8000"

def print_section(title):
    print("\n" + "=" * 80)
    print(f" {title}")
    print("=" * 80)

def test_health():
    """Test health check endpoint"""
    print_section("1. TESTING HEALTH CHECK")
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=5)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data["status"] == "ok", f"Expected status=ok, got {data['status']}"
        print("[PASS] Health check endpoint working")
        return True
    except Exception as e:
        print(f"[FAIL] Health check failed: {e}")
        return False

def test_search():
    """Test search endpoint"""
    print_section("2. TESTING SEARCH ENDPOINT")
    try:
        # Test search for Sector
        response = requests.get(f"{BASE_URL}/api/maps/search",
                               params={"q": "Sector"}, timeout=10)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()

        # Verify response structure
        assert "results" in data, "Missing 'results' in response"
        assert "count" in data, "Missing 'count' in response"
        assert data["count"] > 0, "No results found for 'Sector'"

        # Verify neighborhood structure
        neighborhood = data["results"][0]
        assert "id" in neighborhood, "Missing 'id' in neighborhood"
        assert "name" in neighborhood, "Missing 'name' in neighborhood"
        assert "city" in neighborhood, "Missing 'city' in neighborhood"
        assert "state" in neighborhood, "Missing 'state' in neighborhood"
        assert "latitude" in neighborhood, "Missing 'latitude' in neighborhood"
        assert "longitude" in neighborhood, "Missing 'longitude' in neighborhood"

        print(f"[PASS] Search endpoint found {data['count']} neighborhoods")
        print(f"       Example: {neighborhood['name']}, {neighborhood['city']}, {neighborhood['state']}")
        return neighborhood["id"]
    except Exception as e:
        print(f"[FAIL] Search test failed: {e}")
        return None

def test_neighborhood(neighborhood_id):
    """Test neighborhood endpoint"""
    print_section("3. TESTING NEIGHBORHOOD ENDPOINT")
    try:
        response = requests.get(f"{BASE_URL}/api/maps/neighborhood/{neighborhood_id}",
                               timeout=10)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()

        # Verify response structure
        assert "id" in data, "Missing 'id' in response"
        assert "name" in data, "Missing 'name' in response"
        assert "overall_score" in data, "Missing 'overall_score' in response"
        assert "metrics" in data, "Missing 'metrics' in response"
        assert len(data["metrics"]) == 6, f"Expected 6 metrics, got {len(data['metrics'])}"

        # Verify metrics
        metric_names = [m["name"] for m in data["metrics"]]
        expected_metrics = ["Safety", "Healthcare", "Education", "Connectivity",
                          "Environment", "Infrastructure"]
        for expected in expected_metrics:
            found = any(expected in m for m in metric_names)
            assert found, f"Missing metric containing '{expected}'"

        print(f"[PASS] Neighborhood endpoint working")
        print(f"       Name: {data['name']}")
        print(f"       Overall Score: {data['overall_score']}")
        print(f"       Metrics: {len(data['metrics'])} categories")

        return {
            "id": neighborhood_id,
            "name": data["name"],
            "overall_score": data["overall_score"]
        }
    except Exception as e:
        print(f"[FAIL] Neighborhood test failed: {e}")
        return None

def test_personalize(neighborhood_id):
    """Test personalization endpoint"""
    print_section("4. TESTING PERSONALIZE ENDPOINT")
    try:
        payload = {
            "neighborhood_id": neighborhood_id,
            "priorities": [
                "Safety & Crime",
                "Schools",
                "Healthcare",
                "Environment & Air Quality",
                "Public Transport"
            ]
        }

        response = requests.post(f"{BASE_URL}/personalize", json=payload, timeout=10)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()

        # Verify response structure
        assert "personalizedScore" in data, "Missing 'personalizedScore'"
        assert "factorBreakdown" in data, "Missing 'factorBreakdown'"
        assert "strongestFactors" in data, "Missing 'strongestFactors'"
        assert "weakestFactors" in data, "Missing 'weakestFactors'"

        # Verify scores are in range
        score = data["personalizedScore"]
        assert 0 <= score <= 100, f"Score {score} out of range 0-100"

        # Verify all 10 factors in breakdown
        breakdown = data["factorBreakdown"]
        assert len(breakdown) == 10, f"Expected 10 factors, got {len(breakdown)}"

        # Verify factor scores
        for factor, score in breakdown.items():
            assert 0 <= score <= 100, f"Factor {factor} score {score} out of range"

        print(f"[PASS] Personalize endpoint working")
        print(f"       Personalized Score: {data['personalizedScore']:.1f}")
        print(f"       Strongest Factors: {', '.join(data['strongestFactors'])}")
        print(f"       Weakest Factors: {', '.join(data['weakestFactors'])}")

        return data
    except Exception as e:
        print(f"[FAIL] Personalize test failed: {e}")
        return None

def test_summary(neighborhood_id, personalization_data):
    """Test summary endpoint"""
    print_section("5. TESTING SUMMARY ENDPOINT")
    try:
        payload = {
            "neighborhood_id": neighborhood_id,
            "priorities": [
                "Safety & Crime",
                "Schools",
                "Healthcare",
                "Environment & Air Quality",
                "Public Transport"
            ],
            "personalizedScore": personalization_data["personalizedScore"],
            "factorBreakdown": personalization_data["factorBreakdown"]
        }

        response = requests.post(f"{BASE_URL}/summary", json=payload, timeout=15)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()

        # Verify response structure
        assert "summary" in data, "Missing 'summary' in response"
        summary = data["summary"]
        assert len(summary) > 0, "Summary is empty"

        print(f"[PASS] Summary endpoint working")
        print(f"       Summary length: {len(summary)} characters")
        print(f"       Summary preview: {summary[:100]}...")

        return True
    except Exception as e:
        print(f"[FAIL] Summary test failed: {e}")
        return False

def test_complete_workflow():
    """Test complete user workflow"""
    print_section("COMPLETE USER WORKFLOW TEST")

    # Step 1: Health check
    if not test_health():
        print("\n[FAIL] Backend not responding. Make sure to run: python -m uvicorn backend.app:app --reload")
        return False

    # Step 2: Search
    neighborhood_id = test_search()
    if not neighborhood_id:
        return False

    # Step 3: Get neighborhood details
    neighborhood_data = test_neighborhood(neighborhood_id)
    if not neighborhood_data:
        return False

    # Step 4: Personalize
    personalization_data = test_personalize(neighborhood_id)
    if not personalization_data:
        return False

    # Step 5: Generate summary
    if not test_summary(neighborhood_id, personalization_data):
        return False

    print_section("FINAL RESULT")
    print("[PASS] Complete end-to-end workflow successful!")
    print("\nUser Journey:")
    print(f"  1. Searched for neighborhoods")
    print(f"  2. Selected: {neighborhood_data['name']}")
    print(f"  3. Viewed neighborhood metrics (overall score: {neighborhood_data['overall_score']})")
    print(f"  4. Selected 5 priorities")
    print(f"  5. Received personalized score: {personalization_data['personalizedScore']:.1f}")
    print(f"  6. Generated AI summary")

    return True

if __name__ == "__main__":
    print("\n" + "=" * 80)
    print(" LOCALLENS END-TO-END INTEGRATION TEST")
    print("=" * 80)
    print("\nMake sure both services are running:")
    print("  Backend:  python -m uvicorn backend.app:app --reload")
    print("  Frontend: npm run dev:frontend")
    print("\nStarting integration tests...")

    success = test_complete_workflow()

    print("\n" + "=" * 80)
    if success:
        print(" INTEGRATION TEST PASSED [OK]")
        sys.exit(0)
    else:
        print(" INTEGRATION TEST FAILED [FAIL]")
        sys.exit(1)
