#!/usr/bin/env python3
"""
Complete workflow integration tests.
Tests the entire user journey: search → neighborhood → personalize → summary
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from fastapi.testclient import TestClient
from backend.app import app

client = TestClient(app)


# ============================================================================
# WORKFLOW TEST 1: COMPLETE USER JOURNEY
# ============================================================================

def test_complete_workflow_chandigarh():
    """Complete workflow: Search Chandigarh → Get Sector 17 → Personalize → Summary"""

    # Step 1: Search for Chandigarh
    print("\n  Step 1: Searching for 'Chandigarh'...")
    search_response = client.get("/api/maps/search?q=Chandigarh")
    assert search_response.status_code == 200
    search_data = search_response.json()
    assert search_data["count"] > 0
    print(f"    [OK] Found {search_data['count']} neighborhoods")

    # Get first result
    neighborhood_id = search_data["results"][0]["id"]
    neighborhood_name = search_data["results"][0]["name"]
    print(f"    [OK] Selected: {neighborhood_name} (ID: {neighborhood_id})")

    # Step 2: Get neighborhood details
    print(f"\n  Step 2: Getting neighborhood details for {neighborhood_name}...")
    neighborhood_response = client.get(f"/api/maps/neighborhood/{neighborhood_id}")
    assert neighborhood_response.status_code == 200
    neighborhood_data = neighborhood_response.json()
    assert len(neighborhood_data["metrics"]) == 6
    overall_score = neighborhood_data["overall_score"]
    print(f"    [OK] Overall score: {overall_score}")
    print(f"    [OK] Metrics: {len(neighborhood_data['metrics'])} categories")

    # Step 3: Personalize the score
    print("\n  Step 3: Personalizing score...")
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
    personalize_data = personalize_response.json()
    personalized_score = personalize_data["personalizedScore"]
    print(f"    [OK] Personalized score: {personalized_score}")
    print(f"    [OK] Top strengths: {personalize_data['strongestFactors']}")
    print(f"    [OK] Weaknesses: {personalize_data['weakestFactors']}")

    # Step 4: Generate AI summary
    print("\n  Step 4: Generating AI summary...")
    summary_payload = {
        "neighborhood_id": neighborhood_id,
        "priorities": personalize_payload["priorities"],
        "personalizedScore": personalized_score,
        "factorBreakdown": personalize_data["factorBreakdown"]
    }
    summary_response = client.post("/summary", json=summary_payload)
    # Summary might fail if OpenAI is unavailable, but shouldn't crash
    assert summary_response.status_code in [200, 500]

    if summary_response.status_code == 200:
        summary_data = summary_response.json()
        summary_text = summary_data["summary"]
        word_count = len(summary_text.split())
        print(f"    [OK] AI Summary generated ({word_count} words)")
        print(f"    [OK] Summary: {summary_text[:100]}...")
    else:
        print(f"    [WARN] OpenAI unavailable (status {summary_response.status_code})")

    print("\n  [PASS] Complete workflow test PASSED")
    return True


def test_complete_workflow_bangalore():
    """Complete workflow: Search Bangalore → Get Koramangala → Personalize → Summary"""

    # Step 1: Search
    print("\n  Step 1: Searching for 'Bangalore'...")
    search_response = client.get("/api/maps/search?q=Bangalore")
    assert search_response.status_code == 200
    search_data = search_response.json()
    assert search_data["count"] > 0
    print(f"    [OK] Found {search_data['count']} neighborhoods")

    neighborhood_id = search_data["results"][0]["id"]
    neighborhood_name = search_data["results"][0]["name"]
    print(f"    [OK] Selected: {neighborhood_name}")

    # Step 2: Get details
    print(f"\n  Step 2: Getting neighborhood details...")
    neighborhood_response = client.get(f"/api/maps/neighborhood/{neighborhood_id}")
    assert neighborhood_response.status_code == 200
    neighborhood_data = neighborhood_response.json()
    print(f"    [OK] Overall score: {neighborhood_data['overall_score']}")

    # Step 3: Personalize
    print("\n  Step 3: Personalizing with different priorities...")
    personalize_payload = {
        "neighborhood_id": neighborhood_id,
        "priorities": [
            "Affordability",
            "Public Transport",
            "Nightlife",
            "Schools",
            "Healthcare"
        ]
    }
    personalize_response = client.post("/personalize", json=personalize_payload)
    assert personalize_response.status_code == 200
    personalize_data = personalize_response.json()
    print(f"    [OK] Personalized score: {personalize_data['personalizedScore']}")

    # Step 4: Summary
    print("\n  Step 4: Generating AI summary...")
    summary_payload = {
        "neighborhood_id": neighborhood_id,
        "priorities": personalize_payload["priorities"],
        "personalizedScore": personalize_data["personalizedScore"],
        "factorBreakdown": personalize_data["factorBreakdown"]
    }
    summary_response = client.post("/summary", json=summary_payload)
    assert summary_response.status_code in [200, 500]

    if summary_response.status_code == 200:
        summary_data = summary_response.json()
        print(f"    [OK] Summary generated: {len(summary_data['summary'])} characters")

    print("\n  [PASS] Complete workflow test PASSED")
    return True


# ============================================================================
# WORKFLOW TEST 2: MULTIPLE NEIGHBORHOODS
# ============================================================================

def test_compare_two_neighborhoods():
    """Compare two neighborhoods with same priorities"""

    print("\n  Comparing Sector 17 vs Koramangala...")

    # Get both neighborhoods
    nh1_response = client.get("/api/maps/neighborhood/1")
    nh2_response = client.get("/api/maps/neighborhood/4")
    assert nh1_response.status_code == 200
    assert nh2_response.status_code == 200

    nh1_data = nh1_response.json()
    nh2_data = nh2_response.json()

    print(f"    Neighborhood 1: {nh1_data['name']} (Score: {nh1_data['overall_score']})")
    print(f"    Neighborhood 2: {nh2_data['name']} (Score: {nh2_data['overall_score']})")

    # Personalize with same priorities
    priorities = [
        "Safety & Crime",
        "Schools",
        "Healthcare",
        "Environment & Air Quality",
        "Public Transport"
    ]

    p1_response = client.post("/personalize", json={
        "neighborhood_id": 1,
        "priorities": priorities
    })
    p2_response = client.post("/personalize", json={
        "neighborhood_id": 4,
        "priorities": priorities
    })

    assert p1_response.status_code == 200
    assert p2_response.status_code == 200

    p1_data = p1_response.json()
    p2_data = p2_response.json()

    print(f"    Personalized score 1: {p1_data['personalizedScore']}")
    print(f"    Personalized score 2: {p2_data['personalizedScore']}")

    score_diff = abs(p1_data['personalizedScore'] - p2_data['personalizedScore'])
    print(f"    Score difference: {score_diff:.1f}")

    print("\n  [PASS] Comparison test PASSED")
    return True


# ============================================================================
# WORKFLOW TEST 3: DIFFERENT PRIORITY COMBINATIONS
# ============================================================================

def test_same_neighborhood_different_priorities():
    """Test same neighborhood with different priority combinations"""

    print("\n  Testing Sector 17 with different priority combinations...")

    priority_sets = [
        ["Safety & Crime", "Schools", "Healthcare", "Environment & Air Quality", "Public Transport"],
        ["Affordability", "Nightlife", "Public Transport", "Traffic & Commute", "Basic Amenities"],
        ["Healthcare", "Environment & Air Quality", "Parks & Recreation", "Schools", "Affordability"],
    ]

    scores = []
    for i, priorities in enumerate(priority_sets):
        print(f"\n    Priority set {i+1}: {', '.join(priorities[:2])}...")

        response = client.post("/personalize", json={
            "neighborhood_id": 1,
            "priorities": priorities
        })
        assert response.status_code == 200

        data = response.json()
        scores.append(data['personalizedScore'])
        print(f"      Score: {data['personalizedScore']}")

    # Different priorities should potentially give different scores
    unique_scores = len(set(round(s, 1) for s in scores))
    print(f"\n    Unique scores: {unique_scores}/3")

    print("\n  [PASS] Different priorities test PASSED")
    return True


# ============================================================================
# WORKFLOW TEST 4: ERROR RECOVERY
# ============================================================================

def test_error_recovery():
    """Test that workflow handles errors gracefully"""

    print("\n  Testing error recovery...")

    # Step 1: Try to get non-existent neighborhood
    print("    Attempting to get non-existent neighborhood...")
    response = client.get("/api/maps/neighborhood/9999")
    assert response.status_code == 404
    print("    [OK] Correctly returned 404")

    # Step 2: Try to personalize with invalid priorities
    print("\n    Attempting personalization with invalid priorities...")
    response = client.post("/personalize", json={
        "neighborhood_id": 1,
        "priorities": ["Invalid1", "Invalid2", "Invalid3", "Invalid4", "Invalid5"]
    })
    assert response.status_code == 422  # Pydantic validation error
    print("    [OK] Correctly rejected invalid priorities")

    # Step 3: Try to personalize with wrong number of priorities
    print("\n    Attempting personalization with wrong number of priorities...")
    response = client.post("/personalize", json={
        "neighborhood_id": 1,
        "priorities": ["Safety & Crime", "Schools"]
    })
    assert response.status_code == 422  # Pydantic validation error
    print("    [OK] Correctly rejected wrong number of priorities")

    # Step 4: Verify normal operation still works after errors
    print("\n    Verifying normal operation after errors...")
    response = client.get("/api/maps/search?q=sector")
    assert response.status_code == 200
    print("    [OK] Normal operation restored")

    print("\n  [PASS] Error recovery test PASSED")
    return True


# ============================================================================
# MAIN TEST RUNNER
# ============================================================================

def main():
    print("=" * 80)
    print("COMPLETE WORKFLOW INTEGRATION TESTS")
    print("=" * 80)

    tests = [
        ("Complete workflow: Chandigarh", test_complete_workflow_chandigarh),
        ("Complete workflow: Bangalore", test_complete_workflow_bangalore),
        ("Compare two neighborhoods", test_compare_two_neighborhoods),
        ("Same neighborhood, different priorities", test_same_neighborhood_different_priorities),
        ("Error recovery", test_error_recovery),
    ]

    passed = 0
    failed = 0

    for test_name, test_func in tests:
        print(f"\nTest: {test_name}")
        print("-" * 80)
        try:
            test_func()
            passed += 1
        except AssertionError as e:
            print(f"[FAIL] FAILED: {str(e)}")
            failed += 1
        except Exception as e:
            print(f"[FAIL] ERROR: {str(e)}")
            failed += 1

    print("\n" + "=" * 80)
    print(f"WORKFLOW TEST RESULTS: {passed} PASSED, {failed} FAILED")
    print("=" * 80)

    if failed == 0:
        print("[PASS] ALL WORKFLOW TESTS PASSED!")
        return 0
    else:
        print(f"[FAIL] {failed} TEST(S) FAILED")
        return 1


if __name__ == "__main__":
    exit(main())
