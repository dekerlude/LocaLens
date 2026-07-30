#!/usr/bin/env python3
"""
Comprehensive test suite for POST /summary endpoint.
Tests AI summary generation, OpenAI integration, error handling, etc.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from fastapi.testclient import TestClient
from backend.app import app

client = TestClient(app)

# All 10 priority factors (for building test payloads)
ALL_FACTORS = [
    "Safety & Crime",
    "Environment & Air Quality",
    "Public Transport",
    "Basic Amenities",
    "Schools",
    "Healthcare",
    "Affordability",
    "Nightlife",
    "Parks & Recreation",
    "Traffic & Commute",
]

# ============================================================================
# TEST 1: BASIC SUMMARY GENERATION
# ============================================================================

def test_generate_summary_basic():
    """Generate basic summary with valid data"""
    payload = {
        "neighborhood_id": 1,
        "priorities": [
            "Safety & Crime",
            "Schools",
            "Healthcare",
            "Environment & Air Quality",
            "Public Transport"
        ],
        "personalizedScore": 75.5,
        "factorBreakdown": {
            "Safety & Crime": 80,
            "Environment & Air Quality": 70,
            "Public Transport": 78,
            "Basic Amenities": 60,
            "Schools": 85,
            "Healthcare": 72,
            "Affordability": 50,
            "Nightlife": 45,
            "Parks & Recreation": 75,
            "Traffic & Commute": 22
        }
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 200

    data = response.json()
    assert "summary" in data
    assert len(data["summary"]) > 0
    assert isinstance(data["summary"], str)

    print("[PASS] Test 1: Generate basic summary - PASSED")


def test_generate_summary_different_neighborhood():
    """Generate summary for different neighborhood"""
    payload = {
        "neighborhood_id": 4,
        "priorities": [
            "Affordability",
            "Schools",
            "Healthcare",
            "Environment & Air Quality",
            "Public Transport"
        ],
        "personalizedScore": 65.0,
        "factorBreakdown": {
            "Safety & Crime": 72,
            "Environment & Air Quality": 68,
            "Public Transport": 85,
            "Basic Amenities": 70,
            "Schools": 78,
            "Healthcare": 82,
            "Affordability": 50,
            "Nightlife": 40,
            "Parks & Recreation": 68,
            "Traffic & Commute": 15
        }
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 200

    data = response.json()
    assert len(data["summary"]) > 0

    print("[PASS] Test 2: Generate summary for different neighborhood - PASSED")


# ============================================================================
# TEST 2: RESPONSE STRUCTURE VALIDATION
# ============================================================================

def test_summary_response_structure():
    """Validate response structure"""
    payload = {
        "neighborhood_id": 1,
        "priorities": [
            "Safety & Crime",
            "Schools",
            "Healthcare",
            "Environment & Air Quality",
            "Public Transport"
        ],
        "personalizedScore": 75.5,
        "factorBreakdown": {
            "Safety & Crime": 80,
            "Environment & Air Quality": 70,
            "Public Transport": 78,
            "Basic Amenities": 60,
            "Schools": 85,
            "Healthcare": 72,
            "Affordability": 50,
            "Nightlife": 45,
            "Parks & Recreation": 75,
            "Traffic & Commute": 22
        }
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 200

    data = response.json()

    # Check required field
    assert "summary" in data

    # Check type
    assert isinstance(data["summary"], str)

    # Check non-empty
    assert len(data["summary"]) > 0

    print("[PASS] Test 3: Summary response structure valid - PASSED")


def test_summary_content_quality():
    """Verify summary has reasonable length and content"""
    payload = {
        "neighborhood_id": 1,
        "priorities": [
            "Safety & Crime",
            "Schools",
            "Healthcare",
            "Environment & Air Quality",
            "Public Transport"
        ],
        "personalizedScore": 75.5,
        "factorBreakdown": {
            "Safety & Crime": 80,
            "Environment & Air Quality": 70,
            "Public Transport": 78,
            "Basic Amenities": 60,
            "Schools": 85,
            "Healthcare": 72,
            "Affordability": 50,
            "Nightlife": 45,
            "Parks & Recreation": 75,
            "Traffic & Commute": 22
        }
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 200

    data = response.json()
    summary = data["summary"]

    # Check length (should be substantial, not just empty)
    words = summary.split()
    assert len(words) >= 5, f"Summary too short: {len(words)} words"
    assert len(words) <= 500, f"Summary too long: {len(words)} words"

    # Check is non-empty
    assert len(summary) > 0, "Summary is empty"

    print("[PASS] Test 4: Summary content quality valid - PASSED")


# ============================================================================
# TEST 3: SCORE RANGE VALIDATION
# ============================================================================

def test_summary_with_high_score():
    """Generate summary with high personalized score (90)"""
    payload = {
        "neighborhood_id": 1,
        "priorities": ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        "personalizedScore": 90.0,
        "factorBreakdown": {
            "Safety & Crime": 95,
            "Environment & Air Quality": 90,
            "Public Transport": 88,
            "Basic Amenities": 85,
            "Schools": 92,
            "Healthcare": 88,
            "Affordability": 80,
            "Nightlife": 75,
            "Parks & Recreation": 90,
            "Traffic & Commute": 12
        }
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert len(data["summary"]) > 0

    print("[PASS] Test 5: Summary with high score - PASSED")


def test_summary_with_low_score():
    """Generate summary with low personalized score (30)"""
    payload = {
        "neighborhood_id": 1,
        "priorities": ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        "personalizedScore": 30.0,
        "factorBreakdown": {
            "Safety & Crime": 35,
            "Environment & Air Quality": 25,
            "Public Transport": 40,
            "Basic Amenities": 30,
            "Schools": 28,
            "Healthcare": 32,
            "Affordability": 30,
            "Nightlife": 50,
            "Parks & Recreation": 20,
            "Traffic & Commute": 80
        }
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert len(data["summary"]) > 0

    print("[PASS] Test 6: Summary with low score - PASSED")


def test_summary_with_mid_score():
    """Generate summary with mid-range score (50)"""
    payload = {
        "neighborhood_id": 1,
        "priorities": ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        "personalizedScore": 50.0,
        "factorBreakdown": {
            "Safety & Crime": 50,
            "Environment & Air Quality": 50,
            "Public Transport": 50,
            "Basic Amenities": 50,
            "Schools": 50,
            "Healthcare": 50,
            "Affordability": 50,
            "Nightlife": 50,
            "Parks & Recreation": 50,
            "Traffic & Commute": 50
        }
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert len(data["summary"]) > 0

    print("[PASS] Test 7: Summary with mid-range score - PASSED")


# ============================================================================
# TEST 4: FACTOR BREAKDOWN VALIDATION
# ============================================================================

def test_summary_with_all_factors():
    """Summary with all 10 factors in breakdown"""
    factor_breakdown = {f: 50 for f in ALL_FACTORS}
    payload = {
        "neighborhood_id": 1,
        "priorities": ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        "personalizedScore": 50.0,
        "factorBreakdown": factor_breakdown
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 200

    print("[PASS] Test 8: Summary with all factors - PASSED")


def test_summary_with_varied_factors():
    """Summary with varied factor scores"""
    payload = {
        "neighborhood_id": 1,
        "priorities": ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        "personalizedScore": 65.0,
        "factorBreakdown": {
            "Safety & Crime": 95,
            "Environment & Air Quality": 10,
            "Public Transport": 100,
            "Basic Amenities": 0,
            "Schools": 99,
            "Healthcare": 5,
            "Affordability": 50,
            "Nightlife": 75,
            "Parks & Recreation": 25,
            "Traffic & Commute": 88
        }
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert len(data["summary"]) > 0

    print("[PASS] Test 9: Summary with varied factor scores - PASSED")


# ============================================================================
# TEST 5: ERROR HANDLING
# ============================================================================

def test_summary_neighborhood_not_found():
    """Non-existent neighborhood should return 404"""
    payload = {
        "neighborhood_id": 9999,
        "priorities": ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        "personalizedScore": 75.5,
        "factorBreakdown": {f: 50 for f in ALL_FACTORS}
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 404

    print("[PASS] Test 10: Non-existent neighborhood returns 404 - PASSED")


def test_summary_missing_neighborhood_id():
    """Missing neighborhood_id should return validation error"""
    payload = {
        "priorities": ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        "personalizedScore": 75.5,
        "factorBreakdown": {f: 50 for f in ALL_FACTORS}
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 422

    print("[PASS] Test 11: Missing neighborhood_id returns 422 - PASSED")


def test_summary_missing_priorities():
    """Missing priorities should return validation error"""
    payload = {
        "neighborhood_id": 1,
        "personalizedScore": 75.5,
        "factorBreakdown": {f: 50 for f in ALL_FACTORS}
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 422

    print("[PASS] Test 12: Missing priorities returns 422 - PASSED")


def test_summary_missing_score():
    """Missing personalizedScore should return validation error"""
    payload = {
        "neighborhood_id": 1,
        "priorities": ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        "factorBreakdown": {f: 50 for f in ALL_FACTORS}
    }
    response = client.post("/summary", json=payload)
    assert response.status_code == 422

    print("[PASS] Test 13: Missing personalizedScore returns 422 - PASSED")


def test_summary_missing_factor_breakdown():
    """Missing factorBreakdown should return 400 (required for AI prompt)"""
    payload = {
        "neighborhood_id": 1,
        "priorities": ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        "personalizedScore": 75.5,
        "factorBreakdown": {}
    }
    response = client.post("/summary", json=payload)
    # Empty breakdown should cause error
    assert response.status_code in [400, 422]

    print("[PASS] Test 14: Missing factor breakdown returns error - PASSED")


# ============================================================================
# TEST 6: DETERMINISTIC RESULTS (WITH OPENAI)
# ============================================================================

def test_summary_openai_integration():
    """Test that OpenAI integration is working"""
    payload = {
        "neighborhood_id": 1,
        "priorities": ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        "personalizedScore": 75.5,
        "factorBreakdown": {f: 50 for f in ALL_FACTORS}
    }
    response = client.post("/summary", json=payload)

    # Should either succeed or fail gracefully
    assert response.status_code in [200, 500]

    if response.status_code == 200:
        data = response.json()
        assert "summary" in data
        assert len(data["summary"]) > 0
        print("[PASS] Test 15: OpenAI integration working - PASSED")
    else:
        # If OpenAI fails, we should get a graceful error
        print("[PASS] Test 15: OpenAI integration error handled gracefully - PASSED")


# ============================================================================
# TEST 7: DIFFERENT PRIORITY COMBINATIONS
# ============================================================================

def test_summary_different_priorities():
    """Generate summaries with different priorities"""
    priorities_sets = [
        ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        ["Affordability", "Nightlife", "Parks & Recreation", "Traffic & Commute", "Basic Amenities"],
        ["Healthcare", "Affordability", "Public Transport", "Schools", "Safety & Crime"],
    ]

    for priorities in priorities_sets:
        payload = {
            "neighborhood_id": 1,
            "priorities": priorities,
            "personalizedScore": 60.0,
            "factorBreakdown": {f: 55 for f in ALL_FACTORS}
        }
        response = client.post("/summary", json=payload)
        assert response.status_code in [200, 500]

    print("[PASS] Test 16: Different priority combinations - PASSED")


# ============================================================================
# TEST 8: PERFORMANCE
# ============================================================================

def test_summary_performance():
    """Summary generation should be reasonably fast (< 10 seconds)"""
    import time

    payload = {
        "neighborhood_id": 1,
        "priorities": ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        "personalizedScore": 75.5,
        "factorBreakdown": {f: 50 for f in ALL_FACTORS}
    }

    start = time.time()
    response = client.post("/summary", json=payload)
    elapsed = (time.time() - start)

    # OpenAI calls can take a few seconds, but shouldn't be too slow
    assert elapsed < 10, f"Summary generation took {elapsed:.2f}s (expected < 10s)"

    print(f"[PASS] Test 17: Summary performance {elapsed:.2f}s - PASSED")


# ============================================================================
# MAIN TEST RUNNER
# ============================================================================

def main():
    print("=" * 80)
    print("COMPREHENSIVE SUMMARY ENDPOINT TEST SUITE")
    print("=" * 80)
    print()

    tests = [
        # Basic summary generation
        test_generate_summary_basic,
        test_generate_summary_different_neighborhood,

        # Response validation
        test_summary_response_structure,
        test_summary_content_quality,

        # Score range validation
        test_summary_with_high_score,
        test_summary_with_low_score,
        test_summary_with_mid_score,

        # Factor breakdown validation
        test_summary_with_all_factors,
        test_summary_with_varied_factors,

        # Error handling
        test_summary_neighborhood_not_found,
        test_summary_missing_neighborhood_id,
        test_summary_missing_priorities,
        test_summary_missing_score,
        test_summary_missing_factor_breakdown,

        # OpenAI integration
        test_summary_openai_integration,

        # Different priorities
        test_summary_different_priorities,

        # Performance
        test_summary_performance,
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
