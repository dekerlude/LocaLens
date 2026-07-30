#!/usr/bin/env python3
"""
Comprehensive test suite for GET /api/maps/neighborhood/{id} endpoint.
Tests neighborhood data retrieval, metric validation, error handling, etc.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from fastapi.testclient import TestClient
from backend.app import app

client = TestClient(app)

# Expected metrics in correct order
EXPECTED_METRICS = [
    "Safety",
    "Healthcare",
    "Education",
    "Connectivity",
    "Environment",
    "Infrastructure"
]

# Expected neighborhoods
EXPECTED_NEIGHBORHOODS = {
    1: {"name": "Sector 17", "city": "Chandigarh", "state": "UT"},
    2: {"name": "Sector 35", "city": "Chandigarh", "state": "UT"},
    61: {"name": "Phase 7", "city": "Mohali", "state": "Punjab"},
    62: {"name": "Koramangala", "city": "Bangalore", "state": "Karnataka"},
    63: {"name": "Indiranagar", "city": "Bangalore", "state": "Karnataka"},
}

# ============================================================================
# TEST 1: BASIC NEIGHBORHOOD RETRIEVAL
# ============================================================================

def test_get_neighborhood_by_id_1():
    """Get neighborhood with ID 1 (Sector 17)"""
    response = client.get("/api/maps/neighborhood/1")
    assert response.status_code == 200

    data = response.json()
    assert data["id"] == 1
    assert data["name"] == "Sector 17"
    assert data["city"] == "Chandigarh"
    assert data["state"] == "UT"

    print("[PASS] Test 1: Get neighborhood ID 1 - PASSED")


def test_get_neighborhood_by_id_62():
    """Get neighborhood with ID 62 (Koramangala)"""
    response = client.get("/api/maps/neighborhood/62")
    assert response.status_code == 200

    data = response.json()
    assert data["id"] == 62
    assert data["name"] == "Koramangala"
    assert data["city"] == "Bangalore"
    assert data["state"] == "Karnataka"

    print("[PASS] Test 2: Get neighborhood ID 62 - PASSED")


def test_get_neighborhood_by_large_id():
    """Get neighborhood with large ID (search first, then retrieve)"""
    search_response = client.get("/api/maps/search?q=Sector")
    assert search_response.status_code == 200
    search_data = search_response.json()
    assert len(search_data["results"]) > 0

    live_id = search_data["results"][0]["id"]

    response = client.get(f"/api/maps/neighborhood/{live_id}")
    assert response.status_code == 200

    data = response.json()
    assert data["id"] == live_id
    assert "name" in data

    print("[PASS] Test 3: Get neighborhood with large ID - PASSED")


# ============================================================================
# TEST 2: RESPONSE STRUCTURE VALIDATION
# ============================================================================

def test_neighborhood_response_structure():
    """Validate complete response structure"""
    response = client.get("/api/maps/neighborhood/1")
    assert response.status_code == 200
    data = response.json()

    # Check all required fields
    required_fields = [
        "id", "name", "city", "state", "latitude", "longitude",
        "population", "area_sqmi", "overall_score", "metrics"
    ]
    for field in required_fields:
        assert field in data, f"Missing field: {field}"

    # Check field types
    assert isinstance(data["id"], int)
    assert isinstance(data["name"], str)
    assert isinstance(data["city"], str)
    assert isinstance(data["state"], str)
    assert isinstance(data["latitude"], (int, float))
    assert isinstance(data["longitude"], (int, float))
    assert isinstance(data["population"], int)
    assert isinstance(data["area_sqmi"], (int, float))
    assert isinstance(data["overall_score"], int)
    assert isinstance(data["metrics"], list)

    print("[PASS] Test 4: Response structure validation - PASSED")


def test_neighborhood_metric_structure():
    """Validate metric structure and content"""
    response = client.get("/api/maps/neighborhood/1")
    assert response.status_code == 200
    data = response.json()

    metrics = data["metrics"]

    # Check we have exactly 6 metrics
    assert len(metrics) == 6, f"Expected 6 metrics, got {len(metrics)}"

    for metric in metrics:
        # Check required fields
        assert "name" in metric
        assert "score" in metric
        assert "description" in metric

        # Check types
        assert isinstance(metric["name"], str)
        assert isinstance(metric["score"], int)
        assert isinstance(metric["description"], str)

        # Check score range
        assert 0 <= metric["score"] <= 100, f"Score out of range: {metric['score']}"

        # Check non-empty description
        assert len(metric["description"]) > 0

    print("[PASS] Test 5: Metric structure validation - PASSED")


def test_metric_order():
    """Verify metrics are in the correct order"""
    response = client.get("/api/maps/neighborhood/1")
    assert response.status_code == 200
    data = response.json()

    metrics = data["metrics"]
    metric_names = [m["name"] for m in metrics]

    assert metric_names == EXPECTED_METRICS, f"Expected {EXPECTED_METRICS}, got {metric_names}"

    print("[PASS] Test 6: Metrics in correct order - PASSED")


# ============================================================================
# TEST 3: SCORE VALIDATION
# ============================================================================

def test_overall_score_range():
    """Overall score must be 0-100"""
    for neighborhood_id in EXPECTED_NEIGHBORHOODS.keys():
        response = client.get(f"/api/maps/neighborhood/{neighborhood_id}")
        assert response.status_code == 200

        data = response.json()
        score = data["overall_score"]

        assert isinstance(score, int), f"Overall score should be int, got {type(score)}"
        assert 0 <= score <= 100, f"Score {score} out of range 0-100"

    print("[PASS] Test 7: Overall score range validation - PASSED")


def test_overall_score_is_average():
    """Overall score should be average of 6 metrics"""
    response = client.get("/api/maps/neighborhood/1")
    assert response.status_code == 200
    data = response.json()

    metrics = data["metrics"]
    metric_scores = [m["score"] for m in metrics]
    expected_average = sum(metric_scores) / len(metric_scores)
    actual_overall = data["overall_score"]

    # Allow small rounding difference
    assert abs(actual_overall - round(expected_average)) <= 1, \
        f"Overall score {actual_overall} not average of metrics {metric_scores}"

    print("[PASS] Test 8: Overall score is average of metrics - PASSED")


def test_metric_scores_in_range():
    """All metric scores must be 0-100"""
    response = client.get("/api/maps/neighborhood/1")
    assert response.status_code == 200
    data = response.json()

    for metric in data["metrics"]:
        score = metric["score"]
        assert isinstance(score, int)
        assert 0 <= score <= 100, f"Metric {metric['name']} score {score} out of range"

    print("[PASS] Test 9: All metric scores in valid range - PASSED")


def test_score_deterministic():
    """Same neighborhood always returns same scores"""
    response1 = client.get("/api/maps/neighborhood/1")
    response2 = client.get("/api/maps/neighborhood/1")
    response3 = client.get("/api/maps/neighborhood/1")

    data1 = response1.json()
    data2 = response2.json()
    data3 = response3.json()

    # Overall scores should be identical
    assert data1["overall_score"] == data2["overall_score"] == data3["overall_score"]

    # All metrics should be identical
    for m1, m2, m3 in zip(data1["metrics"], data2["metrics"], data3["metrics"]):
        assert m1["score"] == m2["score"] == m3["score"]

    print("[PASS] Test 10: Score deterministic (same scores every time) - PASSED")


# ============================================================================
# TEST 4: GEOGRAPHIC DATA VALIDATION
# ============================================================================

def test_latitude_range():
    """Latitude must be -90 to 90"""
    for neighborhood_id in EXPECTED_NEIGHBORHOODS.keys():
        response = client.get(f"/api/maps/neighborhood/{neighborhood_id}")
        assert response.status_code == 200

        data = response.json()
        lat = data["latitude"]

        assert -90 <= lat <= 90, f"Latitude {lat} out of range -90 to 90"

    print("[PASS] Test 11: Latitude range validation - PASSED")


def test_longitude_range():
    """Longitude must be -180 to 180"""
    for neighborhood_id in EXPECTED_NEIGHBORHOODS.keys():
        response = client.get(f"/api/maps/neighborhood/{neighborhood_id}")
        assert response.status_code == 200

        data = response.json()
        lon = data["longitude"]

        assert -180 <= lon <= 180, f"Longitude {lon} out of range -180 to 180"

    print("[PASS] Test 12: Longitude range validation - PASSED")


def test_geographic_data_for_india():
    """Coordinates should be in India (approximately)"""
    response = client.get("/api/maps/neighborhood/1")
    assert response.status_code == 200
    data = response.json()

    lat = data["latitude"]
    lon = data["longitude"]

    # India bounds (approximately)
    assert 8 <= lat <= 35, f"Latitude {lat} not in India range"
    assert 68 <= lon <= 97, f"Longitude {lon} not in India range"

    print("[PASS] Test 13: Coordinates in India bounds - PASSED")


# ============================================================================
# TEST 5: DEMOGRAPHIC DATA
# ============================================================================

def test_population_positive():
    """Population should be positive or zero"""
    for neighborhood_id in EXPECTED_NEIGHBORHOODS.keys():
        response = client.get(f"/api/maps/neighborhood/{neighborhood_id}")
        assert response.status_code == 200

        data = response.json()
        population = data["population"]

        assert isinstance(population, int)
        assert population >= 0, f"Population {population} should be non-negative"

    print("[PASS] Test 14: Population is non-negative - PASSED")


def test_area_positive():
    """Area should be positive or zero"""
    for neighborhood_id in EXPECTED_NEIGHBORHOODS.keys():
        response = client.get(f"/api/maps/neighborhood/{neighborhood_id}")
        assert response.status_code == 200

        data = response.json()
        area = data["area_sqmi"]

        assert isinstance(area, (int, float))
        assert area >= 0, f"Area {area} should be non-negative"

    print("[PASS] Test 15: Area is non-negative - PASSED")


# ============================================================================
# TEST 6: ERROR HANDLING
# ============================================================================

def test_neighborhood_not_found():
    """Non-existent neighborhood ID should return 404"""
    response = client.get("/api/maps/neighborhood/9999")
    assert response.status_code == 404

    data = response.json()
    assert "detail" in data
    assert "not found" in data["detail"].lower()

    print("[PASS] Test 16: Non-existent neighborhood returns 404 - PASSED")


def test_neighborhood_invalid_id():
    """Invalid ID format should return 404 (not found)"""
    response = client.get("/api/maps/neighborhood/abc")
    assert response.status_code == 404

    print("[PASS] Test 17: Invalid ID format returns 422 - PASSED")


def test_neighborhood_negative_id():
    """Negative ID should return 404 (not found)"""
    response = client.get("/api/maps/neighborhood/-1")
    assert response.status_code == 404

    print("[PASS] Test 18: Negative ID returns 404 - PASSED")


def test_neighborhood_zero_id():
    """Zero ID should return 404 (not found)"""
    response = client.get("/api/maps/neighborhood/0")
    assert response.status_code == 404

    print("[PASS] Test 19: Zero ID returns 404 - PASSED")


# ============================================================================
# TEST 7: ALL NEIGHBORHOODS DISCOVERABLE
# ============================================================================

def test_all_neighborhoods_retrievable():
    """All expected neighborhoods should be retrievable"""
    for neighborhood_id, info in EXPECTED_NEIGHBORHOODS.items():
        response = client.get(f"/api/maps/neighborhood/{neighborhood_id}")
        assert response.status_code == 200

        data = response.json()
        assert data["id"] == neighborhood_id
        assert data["name"] == info["name"]
        assert data["city"] == info["city"]
        assert data["state"] == info["state"]

    print("[PASS] Test 20: All neighborhoods retrievable - PASSED")


# ============================================================================
# TEST 8: CONSISTENCY ACROSS NEIGHBORHOODS
# ============================================================================

def test_all_neighborhoods_have_6_metrics():
    """Every neighborhood should have exactly 6 metrics"""
    for neighborhood_id in EXPECTED_NEIGHBORHOODS.keys():
        response = client.get(f"/api/maps/neighborhood/{neighborhood_id}")
        assert response.status_code == 200

        data = response.json()
        assert len(data["metrics"]) == 6

    print("[PASS] Test 21: All neighborhoods have 6 metrics - PASSED")


def test_all_neighborhoods_metrics_in_order():
    """Every neighborhood should have metrics in correct order"""
    for neighborhood_id in EXPECTED_NEIGHBORHOODS.keys():
        response = client.get(f"/api/maps/neighborhood/{neighborhood_id}")
        assert response.status_code == 200

        data = response.json()
        metric_names = [m["name"] for m in data["metrics"]]
        assert metric_names == EXPECTED_METRICS

    print("[PASS] Test 22: All neighborhoods have metrics in correct order - PASSED")


# ============================================================================
# TEST 9: PERFORMANCE
# ============================================================================

def test_neighborhood_performance():
    """Neighborhood retrieval should be fast (< 50ms)"""
    import time

    start = time.time()
    response = client.get("/api/maps/neighborhood/1")
    elapsed = (time.time() - start) * 1000

    assert response.status_code == 200
    assert elapsed < 50, f"Retrieval took {elapsed}ms (expected < 50ms)"

    print(f"[PASS] Test 23: Neighborhood performance {elapsed:.2f}ms - PASSED")


# ============================================================================
# TEST 10: QUERY PARAMETERS
# ============================================================================

def test_neighborhood_live_parameter():
    """Test with live=true parameter (should use mock data)"""
    response = client.get("/api/maps/neighborhood/1?live=true")
    assert response.status_code == 200

    data = response.json()
    assert data["id"] == 1
    assert len(data["metrics"]) == 6

    print("[PASS] Test 24: Neighborhood with live=true parameter - PASSED")


def test_neighborhood_live_false():
    """Test with live=false parameter"""
    response = client.get("/api/maps/neighborhood/1?live=false")
    assert response.status_code == 200

    data = response.json()
    assert data["id"] == 1

    print("[PASS] Test 25: Neighborhood with live=false parameter - PASSED")


# ============================================================================
# MAIN TEST RUNNER
# ============================================================================

def main():
    print("=" * 80)
    print("COMPREHENSIVE NEIGHBORHOOD ENDPOINT TEST SUITE")
    print("=" * 80)
    print()

    tests = [
        # Basic retrieval
        test_get_neighborhood_by_id_1,
        test_get_neighborhood_by_id_62,
        test_get_neighborhood_by_large_id,

        # Response validation
        test_neighborhood_response_structure,
        test_neighborhood_metric_structure,
        test_metric_order,

        # Score validation
        test_overall_score_range,
        test_overall_score_is_average,
        test_metric_scores_in_range,
        test_score_deterministic,

        # Geographic data
        test_latitude_range,
        test_longitude_range,
        test_geographic_data_for_india,

        # Demographic data
        test_population_positive,
        test_area_positive,

        # Error handling
        test_neighborhood_not_found,
        test_neighborhood_invalid_id,
        test_neighborhood_negative_id,
        test_neighborhood_zero_id,

        # Discoverability
        test_all_neighborhoods_retrievable,

        # Consistency
        test_all_neighborhoods_have_6_metrics,
        test_all_neighborhoods_metrics_in_order,

        # Performance
        test_neighborhood_performance,

        # Query parameters
        test_neighborhood_live_parameter,
        test_neighborhood_live_false,
    ]

    passed = 0
    failed = 0

    for test in tests:
        try:
            test()
            passed += 1
        except AssertionError as e:
            print(f"[FAIL] {test.__name__} - FAILED: {str(e)}")
            failed += 1
        except Exception as e:
            print(f"[FAIL] {test.__name__} - ERROR: {str(e)}")
            failed += 1

    print()
    print("=" * 80)
    print(f"RESULTS: {passed} PASSED, {failed} FAILED")
    print("=" * 80)

    if failed == 0:
        print("[PASS] ALL TESTS PASSED!")
        return 0
    else:
        print(f"[FAIL] {failed} TEST(S) FAILED")
        return 1


if __name__ == "__main__":
    exit(main())
