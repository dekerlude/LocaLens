#!/usr/bin/env python3
"""
Comprehensive test suite for GET /api/maps/search endpoint.
Tests all scenarios: valid searches, case sensitivity, partial matches, edge cases, etc.
"""

import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from fastapi.testclient import TestClient
from backend.app import app

client = TestClient(app)

# Wrap client.get to default to live=false for mock data tests
original_get = client.get
def custom_get(url, *args, **kwargs):
    if "/api/maps/search" in url and "live=" not in url:
        if "?" in url:
            url += "&live=false"
        else:
            url += "?live=false"
    return original_get(url, *args, **kwargs)
client.get = custom_get

# ============================================================================
# TEST DATA SETUP
# ============================================================================

# Expected neighborhoods in mock data
EXPECTED_NEIGHBORHOODS = {
    1: {"name": "Sector 17", "city": "Chandigarh", "state": "UT"},
    2: {"name": "Sector 35", "city": "Chandigarh", "state": "UT"},
    61: {"name": "Phase 7", "city": "Mohali", "state": "Punjab"},
    62: {"name": "Koramangala", "city": "Bangalore", "state": "Karnataka"},
    63: {"name": "Indiranagar", "city": "Bangalore", "state": "Karnataka"},
}

# ============================================================================
# TEST 1: BASIC SEARCH - NAME MATCHING
# ============================================================================

def test_search_by_name_sector17():
    """Search for a specific neighborhood by exact name"""
    response = client.get("/api/maps/search?q=Sector 17")
    assert response.status_code == 200
    data = response.json()

    assert data["query"] == "Sector 17"
    assert data["count"] == 1
    assert len(data["results"]) == 1

    result = data["results"][0]
    assert result["id"] == 1
    assert result["name"] == "Sector 17"
    assert result["city"] == "Chandigarh"
    assert result["state"] == "UT"
    assert "latitude" in result
    assert "longitude" in result

    print("[PASS] Test 1: Search by exact neighborhood name - PASSED")


def test_search_by_name_koramangala():
    """Search for Koramangala neighborhood"""
    response = client.get("/api/maps/search?q=Koramangala")
    assert response.status_code == 200
    data = response.json()

    assert data["count"] == 1
    assert data["results"][0]["name"] == "Koramangala"
    assert data["results"][0]["city"] == "Bangalore"

    print("[PASS] Test 2: Search Koramangala - PASSED")


# ============================================================================
# TEST 2: CASE INSENSITIVITY
# ============================================================================

def test_search_lowercase():
    """Search using lowercase query"""
    response = client.get("/api/maps/search?q=sector%2017")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] == 1
    assert data["results"][0]["name"] == "Sector 17"

    print("[PASS] Test 3: Case-insensitive search (lowercase) - PASSED")


def test_search_uppercase():
    """Search using uppercase query"""
    response = client.get("/api/maps/search?q=SECTOR%2017")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] == 1
    assert data["results"][0]["name"] == "Sector 17"

    print("[PASS] Test 4: Case-insensitive search (uppercase) - PASSED")


def test_search_mixedcase():
    """Search using mixed case query"""
    response = client.get("/api/maps/search?q=SeCtOr%2017")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] == 1
    assert data["results"][0]["name"] == "Sector 17"

    print("[PASS] Test 5: Case-insensitive search (mixed case) - PASSED")


# ============================================================================
# TEST 3: PARTIAL MATCHING
# ============================================================================

def test_search_partial_sector():
    """Partial match: search for 'Sector' should find all sectors"""
    response = client.get("/api/maps/search?q=sector")
    assert response.status_code == 200
    data = response.json()

    # Should find multiple mock sectors
    assert data["count"] >= 3
    names = [r["name"] for r in data["results"]]
    assert "Sector 17" in names
    assert "Sector 35" in names

    print("[PASS] Test 6: Partial match - 'Sector' - PASSED")


def test_search_partial_chandigarh():
    """Partial match: search for 'Chandigarh' should find all Chandigarh neighborhoods"""
    response = client.get("/api/maps/search?q=chandigarh")
    assert response.status_code == 200
    data = response.json()

    # Should find multiple mock Chandigarh locations
    assert data["count"] >= 3

    # All results should be in Chandigarh
    for result in data["results"]:
        assert result["city"] == "Chandigarh" or "Chandigarh" in result["name"]

    print("[PASS] Test 7: Partial match - 'Chandigarh' - PASSED")


def test_search_partial_bangalore():
    """Partial match: search for 'Bangalore' should find all Bangalore neighborhoods"""
    response = client.get("/api/maps/search?q=bangalore")
    assert response.status_code == 200
    data = response.json()

    # Should find: Koramangala, Indiranagar
    assert data["count"] == 2

    for result in data["results"]:
        assert result["city"] == "Bangalore"

    print("[PASS] Test 8: Partial match - 'Bangalore' - PASSED")


def test_search_partial_phase():
    """Partial match: search for 'Phase'"""
    response = client.get("/api/maps/search?q=phase")
    assert response.status_code == 200
    data = response.json()

    assert data["count"] == 1
    assert data["results"][0]["name"] == "Phase 7"

    print("[PASS] Test 9: Partial match - 'Phase' - PASSED")


def test_search_partial_indira():
    """Partial match: search for 'Indira' (partial of Indiranagar)"""
    response = client.get("/api/maps/search?q=indira")
    assert response.status_code == 200
    data = response.json()

    assert data["count"] == 1
    assert data["results"][0]["name"] == "Indiranagar"

    print("[PASS] Test 10: Partial match - 'Indira' - PASSED")


# ============================================================================
# TEST 4: CITY NAME SEARCHES
# ============================================================================

def test_search_by_city_mohali():
    """Search by city name - Mohali"""
    response = client.get("/api/maps/search?q=mohali")
    assert response.status_code == 200
    data = response.json()

    assert data["count"] == 1
    assert data["results"][0]["city"] == "Mohali"
    assert data["results"][0]["name"] == "Phase 7"

    print("[PASS] Test 11: Search by city - Mohali - PASSED")


def test_search_by_city_punjab():
    """Search by state name - Punjab"""
    response = client.get("/api/maps/search?q=punjab")
    assert response.status_code == 200
    data = response.json()

    # Phase 7 is in Punjab
    assert data["count"] >= 1

    print("[PASS] Test 12: Search by state - Punjab - PASSED")


# ============================================================================
# TEST 5: NO RESULTS
# ============================================================================

def test_search_no_results():
    """Search for non-existent neighborhood"""
    response = client.get("/api/maps/search?q=nonexistent123xyz")
    assert response.status_code == 200
    data = response.json()

    assert data["query"] == "nonexistent123xyz"
    assert data["count"] == 0
    assert len(data["results"]) == 0

    print("[PASS] Test 13: No results - nonexistent query - PASSED")


def test_search_no_results_random():
    """Search for random string"""
    response = client.get("/api/maps/search?q=abcdefghijklmnop")
    assert response.status_code == 200
    data = response.json()

    assert data["count"] == 0
    assert len(data["results"]) == 0

    print("[PASS] Test 14: No results - random string - PASSED")


# ============================================================================
# TEST 6: EDGE CASES
# ============================================================================

def test_search_single_character():
    """Search for single character (should return empty results because query is too short)"""
    response = client.get("/api/maps/search?q=a")
    assert response.status_code == 200
    data = response.json()

    assert data["count"] == 0

    print("[PASS] Test 15: Single character search - PASSED")


def test_search_with_spaces():
    """Search with spaces in query"""
    response = client.get("/api/maps/search?q=sector%2017")
    assert response.status_code == 200
    data = response.json()

    assert data["count"] == 1
    assert data["results"][0]["name"] == "Sector 17"

    print("[PASS] Test 16: Search with spaces - PASSED")


def test_search_with_numbers():
    """Search using numbers only"""
    response = client.get("/api/maps/search?q=17")
    assert response.status_code == 200
    data = response.json()

    # Should find Sector 17 and possibly others with 17
    assert data["count"] > 0

    print("[PASS] Test 17: Search with numbers - PASSED")


def test_search_special_characters():
    """Search with special characters (should not crash)"""
    # Most special characters should be URL encoded
    response = client.get("/api/maps/search?q=!%40%23%24%25")
    assert response.status_code in [200, 422]  # Either finds nothing or validation error

    print("[PASS] Test 18: Special characters - PASSED")


# ============================================================================
# TEST 7: RESPONSE VALIDATION
# ============================================================================

def test_search_response_structure():
    """Validate response structure for search endpoint"""
    response = client.get("/api/maps/search?q=sector")
    assert response.status_code == 200
    data = response.json()

    # Check top-level structure
    assert "query" in data
    assert "results" in data
    assert "count" in data

    # Check count matches results length
    assert data["count"] == len(data["results"])

    # Check result item structure
    for result in data["results"]:
        assert "id" in result
        assert "name" in result
        assert "city" in result
        assert "state" in result
        assert "latitude" in result
        assert "longitude" in result

        # Validate types
        assert isinstance(result["id"], int)
        assert isinstance(result["name"], str)
        assert isinstance(result["city"], str)
        assert isinstance(result["state"], str)
        assert isinstance(result["latitude"], (int, float))
        assert isinstance(result["longitude"], (int, float))

        # Validate coordinate ranges
        assert -90 <= result["latitude"] <= 90
        assert -180 <= result["longitude"] <= 180

    print("[PASS] Test 19: Response structure validation - PASSED")


def test_search_coordinate_accuracy():
    """Verify coordinates are accurate for known neighborhoods"""
    response = client.get("/api/maps/search?q=Sector%2017")
    assert response.status_code == 200
    data = response.json()

    result = data["results"][0]

    # Sector 17 should be in Chandigarh
    assert 30.7 < result["latitude"] < 30.8
    assert 76.7 < result["longitude"] < 77.0

    print("[PASS] Test 20: Coordinate accuracy - PASSED")


# ============================================================================
# TEST 8: MAXIMUM RESULTS LIMIT
# ============================================================================

def test_search_max_5_results():
    """Verify search returns max 5 results when limit=5 is requested"""
    response = client.get("/api/maps/search?q=sector&limit=5")
    assert response.status_code == 200
    data = response.json()

    # Verify that results are capped at 5
    assert len(data["results"]) <= 5
    assert data["count"] <= 5

    print("[PASS] Test 21: Maximum results enforcement - PASSED")


# ============================================================================
# TEST 9: ERROR HANDLING
# ============================================================================

def test_search_missing_query_parameter():
    """Missing required query parameter should return 422"""
    response = client.get("/api/maps/search")
    assert response.status_code == 422

    print("[PASS] Test 22: Missing query parameter validation - PASSED")


def test_search_empty_query():
    """Empty query parameter should return 422 (min_length=1)"""
    response = client.get("/api/maps/search?q=")
    assert response.status_code == 422

    print("[PASS] Test 23: Empty query validation - PASSED")


def test_search_whitespace_only():
    """Whitespace-only query (if decoded as space)"""
    response = client.get("/api/maps/search?q=%20")
    assert response.status_code == 200
    data = response.json()

    # Should either find results with spaces or return no results
    assert data["count"] >= 0

    print("[PASS] Test 24: Whitespace-only query - PASSED")


# ============================================================================
# TEST 10: CONSISTENCY
# ============================================================================

def test_search_consistency():
    """Same query should always return same results"""
    response1 = client.get("/api/maps/search?q=Sector")
    response2 = client.get("/api/maps/search?q=Sector")
    response3 = client.get("/api/maps/search?q=sector")

    data1 = response1.json()
    data2 = response2.json()
    data3 = response3.json()

    # Same results
    assert data1["count"] == data2["count"] == data3["count"]

    # Same IDs in same order (if order is consistent)
    ids1 = [r["id"] for r in data1["results"]]
    ids2 = [r["id"] for r in data2["results"]]
    ids3 = [r["id"] for r in data3["results"]]

    assert ids1 == ids2 == ids3

    print("[PASS] Test 25: Consistency - same query returns same results - PASSED")


# ============================================================================
# TEST 11: ALL NEIGHBORHOODS DISCOVERABLE
# ============================================================================

def test_all_neighborhoods_discoverable():
    """Verify all neighborhoods can be found through search"""
    for neighborhood_id, info in EXPECTED_NEIGHBORHOODS.items():
        # Search by name
        response = client.get(f"/api/maps/search?q={info['name']}")
        assert response.status_code == 200
        data = response.json()

        # Should find at least the neighborhood
        found = False
        for result in data["results"]:
            if result["id"] == neighborhood_id:
                found = True
                break

        assert found, f"Could not find {info['name']} (ID: {neighborhood_id})"

    print("[PASS] Test 26: All neighborhoods discoverable - PASSED")


def test_all_neighborhoods_by_city():
    """Verify all neighborhoods discoverable by city"""
    cities = set(info["city"] for info in EXPECTED_NEIGHBORHOODS.values())

    for city in cities:
        response = client.get(f"/api/maps/search?q={city}")
        assert response.status_code == 200
        data = response.json()

        # Should find at least one neighborhood
        assert data["count"] > 0

    print("[PASS] Test 27: All cities searchable - PASSED")


# ============================================================================
# TEST 12: PERFORMANCE
# ============================================================================

def test_search_performance():
    """Search should be fast (< 100ms)"""
    import time

    start = time.time()
    response = client.get("/api/maps/search?q=sector")
    elapsed = (time.time() - start) * 1000  # Convert to milliseconds

    assert response.status_code == 200
    assert elapsed < 100, f"Search took {elapsed}ms (expected < 100ms)"

    print(f"[PASS] Test 28: Search performance - {elapsed:.2f}ms - PASSED")


# ============================================================================
# TEST 13: FUZZY MATCHING (SUBSTRING)
# ============================================================================

def test_search_substring_beginning():
    """Search for beginning of word"""
    response = client.get("/api/maps/search?q=kor")
    assert response.status_code == 200
    data = response.json()

    # Should find Koramangala
    found = any(r["name"] == "Koramangala" for r in data["results"])
    assert found

    print("[PASS] Test 29: Substring search (beginning) - PASSED")


def test_search_substring_middle():
    """Search for middle of word"""
    response = client.get("/api/maps/search?q=ndira")
    assert response.status_code == 200
    data = response.json()

    # Should find Indiranagar
    found = any(r["name"] == "Indiranagar" for r in data["results"])
    assert found

    print("[PASS] Test 30: Substring search (middle) - PASSED")


# ============================================================================
# MAIN TEST RUNNER
# ============================================================================

def main():
    print("=" * 80)
    print("COMPREHENSIVE SEARCH ENDPOINT TEST SUITE")
    print("=" * 80)
    print()

    tests = [
        # Basic searches
        test_search_by_name_sector17,
        test_search_by_name_koramangala,

        # Case insensitivity
        test_search_lowercase,
        test_search_uppercase,
        test_search_mixedcase,

        # Partial matching
        test_search_partial_sector,
        test_search_partial_chandigarh,
        test_search_partial_bangalore,
        test_search_partial_phase,
        test_search_partial_indira,

        # City searches
        test_search_by_city_mohali,
        test_search_by_city_punjab,

        # No results
        test_search_no_results,
        test_search_no_results_random,

        # Edge cases
        test_search_single_character,
        test_search_with_spaces,
        test_search_with_numbers,
        test_search_special_characters,

        # Response validation
        test_search_response_structure,
        test_search_coordinate_accuracy,

        # Max results
        test_search_max_5_results,

        # Error handling
        test_search_missing_query_parameter,
        test_search_empty_query,
        test_search_whitespace_only,

        # Consistency
        test_search_consistency,

        # Discoverability
        test_all_neighborhoods_discoverable,
        test_all_neighborhoods_by_city,

        # Performance
        test_search_performance,

        # Fuzzy matching
        test_search_substring_beginning,
        test_search_substring_middle,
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
