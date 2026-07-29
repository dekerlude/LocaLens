# API Contract – Maps & Data Module

**Version:** 0.1 (MVP)  
**Status:** Ready for Frontend/Backend Integration  
**Base URL:** `/api/maps`

---

## Endpoint 1: Search Neighborhoods

**Route:** `GET /api/maps/search`

**Query Parameters:**
| Parameter | Type | Required | Min Length | Description |
|-----------|------|----------|-----------|-------------|
| `q` | string | Yes | 1 | Search query (neighborhood or city name) |

**Request Example:**
```bash
GET /api/maps/search?q=brooklyn
```

**Response Model:**
```typescript
interface SearchResponse {
  query: string;
  results: NeighborhoodBasic[];
  count: number;
}

interface NeighborhoodBasic {
  id: number;
  name: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
}
```

**Status Code 200 – Success:**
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
    }
  ],
  "count": 1
}
```

**Status Code 422 – Validation Error:**
```json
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

## Endpoint 2: Get Neighborhood Details

**Route:** `GET /api/maps/neighborhood/{neighborhood_id}`

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `neighborhood_id` | integer | Yes | The neighborhood ID |

**Request Example:**
```bash
GET /api/maps/neighborhood/1
```

**Response Model:**
```typescript
interface NeighborhoodResponse {
  id: number;
  name: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  population: number;
  area_sqmi: number;
  overall_score: number; // 0-100
  metrics: MetricScore[];
}

interface MetricScore {
  name: string; // "Safety", "Healthcare", "Education", "Connectivity", "Environment", "Infrastructure"
  score: number; // 0-100
  description: string;
}
```

**Status Code 200 – Success:**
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

**Status Code 404 – Not Found:**
```json
{
  "detail": "Neighborhood not found"
}
```

---

## Integration Checklist

### Frontend Team (Developer 1, 2)
- [ ] Import `/api/maps/search` endpoint in `lib/api.ts`
- [ ] Create `useSearch` hook that calls search endpoint
- [ ] Create `SearchBar` component that uses `useSearch`
- [ ] Create `SearchResults` component that displays results
- [ ] Test with mock neighborhoods (Brooklyn, Williamsburg, etc.)

### Dashboard Team (Developer 2)
- [ ] Import `/api/maps/neighborhood/{id}` endpoint
- [ ] Create `useNeighborhood` hook that fetches neighborhood data
- [ ] Display `overall_score` on ScoreCard
- [ ] Display 6 `metrics` in MetricsGrid
- [ ] Test with neighborhood ID 1, 2, 3, 4, 5

### Personalization Team (Developer 2, 3)
- [ ] Use `metrics` array to apply profile weights
- [ ] Implement weighting logic: `weighted_score = sum(metric.score * profile.weight[metric.name])`
- [ ] Ensure personalized score updates when profile changes

### AI Summary Team (Developer 4)
- [ ] Pass neighborhood data to OpenAI prompt:
  - `name`, `city`, `overall_score`, `metrics` (all 6)
- [ ] Include profile in prompt for personalized summary
- [ ] Generate 2–4 sentence explanation

---

## Data Guarantees

**Search Endpoint:**
- Case-insensitive partial matching (substring match)
- Returns max 5 results per search
- Results include all fields needed for SearchCard
- `count` matches `results.length`

**Neighborhood Endpoint:**
- Always returns 6 metrics (same order):
  1. Safety
  2. Healthcare
  3. Education
  4. Connectivity
  5. Environment
  6. Infrastructure
- `overall_score` = average of all 6 metric scores
- Scores never exceed 0–100 range
- Same neighborhood ID always returns same scores

---

## Example Integration: Frontend Hook

```typescript
// lib/hooks/useNeighborhood.ts
import { useEffect, useState } from "react";

interface NeighborhoodResponse {
  id: number;
  name: string;
  city: string;
  overall_score: number;
  metrics: Array<{ name: string; score: number }>;
}

export function useNeighborhood(id: number) {
  const [data, setData] = useState<NeighborhoodResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/maps/neighborhood/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  return { data, loading, error };
}
```

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 0.1 | 2026-07-29 | Initial MVP: Search and neighborhood detail endpoints |

---

**API Designer:** Maps & Data Module Lead  
**Last Updated:** 2026-07-29  
**Next Review:** When database integration begins (LATER phase)
