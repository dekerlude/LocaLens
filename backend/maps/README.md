# Maps & Data Module (MVP)

**Status:** ✅ Complete and ready for integration  
**Build Time:** ~1.5 hours  
**API Version:** v0.1 (mock data)

---

## What Was Built

This module provides two FastAPI endpoints for neighborhood search and data retrieval:

### Endpoints

#### 1. **Search Neighborhoods**
```
GET /api/maps/search?q=<query>
```

**Query Parameters:**
- `q` (required): Neighborhood or city name (case-insensitive partial match)

**Example Requests:**
```bash
curl "http://localhost:8000/api/maps/search?q=brooklyn"
curl "http://localhost:8000/api/maps/search?q=williamsburg"
curl "http://localhost:8000/api/maps/search?q=queens"
```

**Example Response:**
```json
{
  "query": "brooklyn",
  "results": [
    {
      "id": 1,
      "name": "Brooklyn Heights",
      "city": "Brooklyn",
      "state": "NY",
      "latitude": 40.6958,
      "longitude": -73.9911
    },
    {
      "id": 2,
      "name": "Williamsburg",
      "city": "Brooklyn",
      "state": "NY",
      "latitude": 40.7081,
      "longitude": -73.9565
    },
    {
      "id": 4,
      "name": "Park Slope",
      "city": "Brooklyn",
      "state": "NY",
      "latitude": 40.6616,
      "longitude": -73.9776
    }
  ],
  "count": 3
}
```

---

#### 2. **Get Neighborhood Details**
```
GET /api/maps/neighborhood/{neighborhood_id}
```

**Path Parameters:**
- `neighborhood_id`: The neighborhood ID (integer)

**Example Request:**
```bash
curl "http://localhost:8000/api/maps/neighborhood/1"
```

**Example Response:**
```json
{
  "id": 1,
  "name": "Brooklyn Heights",
  "city": "Brooklyn",
  "state": "NY",
  "latitude": 40.6958,
  "longitude": -73.9911,
  "population": 35000,
  "area_sqmi": 0.56,
  "overall_score": 72,
  "metrics": [
    {
      "name": "Safety",
      "score": 75,
      "description": "Crime rate and public safety measures"
    },
    {
      "name": "Healthcare",
      "score": 68,
      "description": "Access to hospitals and medical facilities"
    },
    {
      "name": "Education",
      "score": 72,
      "description": "School quality and educational institutions"
    },
    {
      "name": "Connectivity",
      "score": 78,
      "description": "Public transit and traffic conditions"
    },
    {
      "name": "Environment",
      "score": 70,
      "description": "Green spaces and air quality"
    },
    {
      "name": "Infrastructure",
      "score": 68,
      "description": "Roads, utilities, and public services"
    }
  ]
}
```

---

## Available Neighborhoods (Mock Data)

| ID | Name | City | Latitude | Longitude |
|----|------|------|----------|-----------|
| 1 | Brooklyn Heights | Brooklyn | 40.6958 | -73.9911 |
| 2 | Williamsburg | Brooklyn | 40.7081 | -73.9565 |
| 3 | Upper West Side | Manhattan | 40.7810 | -73.9740 |
| 4 | Park Slope | Brooklyn | 40.6616 | -73.9776 |
| 5 | Long Island City | Queens | 40.7471 | -73.9496 |

---

## Scoring Details

**Overall Score:** Average of all 6 metrics (0–100)

**Metrics (6 total):**
1. **Safety** — Crime rate and public safety measures
2. **Healthcare** — Access to hospitals and medical facilities
3. **Education** — School quality and educational institutions
4. **Connectivity** — Public transit and traffic conditions
5. **Environment** — Green spaces and air quality
6. **Infrastructure** — Roads, utilities, and public services

**Algorithm:** Deterministic mock scoring
- Same neighborhood always produces same scores
- Different neighborhoods have different score patterns
- Scores are realistic (50–90 range per metric)

---

## Integration Instructions

To use this module in the main FastAPI app:

```python
# backend/app.py
from fastapi import FastAPI
from backend.maps import router as maps_router

app = FastAPI()
app.include_router(maps_router)
```

The routes will be available at `/api/maps/search` and `/api/maps/neighborhood/{id}`.

---

## Error Handling

**Neighborhood Not Found:**
```
GET /api/maps/neighborhood/999

Response: 404 Not Found
{
  "detail": "Neighborhood not found"
}
```

**Missing Search Query:**
```
GET /api/maps/search

Response: 422 Unprocessable Entity
{
  "detail": [
    {
      "loc": ["query", "q"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

---

## Files Created

```
backend/maps/
├── __init__.py                          # Router export
├── models.py                            # Pydantic schemas
├── scoring.py                           # Mock scoring algorithm
├── routes.py                            # FastAPI endpoints
├── data/
│   └── neighborhoods.json               # Mock neighborhood data
├── README.md                            # This file
└── TASKS.md                             # MVP checklist
```

---

## Testing the Module (Standalone)

```bash
# Install dependencies
pip install fastapi uvicorn pydantic

# Run a minimal test server
cd backend
python3 -c "
from fastapi import FastAPI
from maps import router

app = FastAPI()
app.include_router(router)

if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host='0.0.0.0', port=8000)
"
```

Then visit:
- http://localhost:8000/api/maps/search?q=brooklyn
- http://localhost:8000/api/maps/neighborhood/1

---

## What's NOT in MVP (LATER)

- Real Mapbox geocoding (currently mock)
- PostGIS spatial queries (currently JSON file lookups)
- Real neighborhood data from external APIs
- Database persistence
- Advanced filtering (price ranges, walkability, etc.)
- Caching

---

## Next Steps for Team

1. **Frontend:** Import endpoints in lib/api.ts and useSearch/useNeighborhood hooks
2. **Backend:** Integrate router into main app.py
3. **Dashboard:** Display scores and metrics from `/neighborhood/{id}` endpoint
4. **Personalization:** Use overall_score and metrics for profile weighting (TASK-29)
5. **AI Summary:** Pass neighborhood data to OpenAI prompt (TASK-31)

---

**Built:** July 29, 2026  
**Branch:** feature/maps-data  
**Developer:** Maps & Data Module Lead
