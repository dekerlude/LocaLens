# Maps & Data Module – MVP Tasks (4-Hour Build)

**Timeline:** 4 hours total  
**Status:** Starting build  
**Branch:** feature/maps-data

---

## MVP Tasks (Ship These)

- [x] **File 1:** Create `backend/maps/__init__.py` (router init)
  - Task: Define router and export
  - Status: ✅ COMPLETE
  
- [x] **File 2:** Create `backend/maps/data/neighborhoods.json` (mock data)
  - Task: Define 5 neighborhoods with coordinates, names
  - Status: ✅ COMPLETE (5 NYC neighborhoods: Brooklyn Heights, Williamsburg, Upper West Side, Park Slope, Long Island City)
  
- [x] **File 3:** Create `backend/maps/models.py` (Pydantic schemas)
  - Task: SearchQuery, SearchResult, NeighborhoodResponse schemas
  - Status: ✅ COMPLETE (NeighborhoodBasic, SearchResponse, MetricScore, NeighborhoodResponse)
  
- [x] **File 4:** Create `backend/maps/scoring.py` (mock scoring logic)
  - Task: Calculate mock scores for Safety, Healthcare, Education, Connectivity, Environment, Infrastructure
  - Status: ✅ COMPLETE (deterministic algorithm, same neighborhood always same score)
  
- [x] **File 5:** Create `backend/maps/routes.py` (FastAPI endpoints)
  - Task: Implement GET /search and GET /neighborhood/{id}
  - Status: ✅ COMPLETE (both endpoints implemented with proper error handling)
  
- [ ] **Integration:** Wire routes into main FastAPI app
  - Task: Import router in backend/app.py (if/when created)
  - Effort: 10 min

**Total Time Spent:** ~1.5 hours  
**Remaining Buffer:** 2.5 hours for integration, testing, debugging, refinement

---

## LATER Tasks (Post-MVP)

- [ ] TASK-04: Create PostgreSQL schema with PostGIS
- [ ] TASK-25: Database connection pooling & ORM
- [ ] TASK-26: Real scoring algorithm (replace mock)
- [ ] TASK-27b: Real Mapbox geocoding (replace mock)
- [ ] TASK-28b: Real neighborhood data queries

---

## Success Criteria (MVP)

- [ ] GET `/search?q=brooklyn` returns list of neighborhoods
- [ ] GET `/neighborhood/1` returns neighborhood with score (0-100) + 6 metrics
- [ ] Both endpoints return valid Pydantic responses
- [ ] No external API calls (all mocked data)
- [ ] Frontend team can build against these endpoints immediately

---

## Files to Keep Clean

✅ **ONLY create/edit:**
- backend/maps/__init__.py
- backend/maps/data/neighborhoods.json
- backend/maps/models.py
- backend/maps/scoring.py
- backend/maps/routes.py

❌ **NEVER edit:**
- frontend/* (any file)
- backend/app.py (will import routes, don't modify core)
- backend/routes/* (other modules)
- database/* (no DB for MVP)
- Any .env or config files
