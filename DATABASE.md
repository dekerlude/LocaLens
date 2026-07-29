# LocalLens Database Design

**Version:** 1.0 (MVP)  
**Status:** Approved  
**Owner:** Backend Team

---

# Purpose

This document defines the database architecture for LocalLens.

It acts as the single source of truth for:

- PostgreSQL schema
- PostGIS integration
- SQLAlchemy models
- Relationships
- Constraints
- Indexes
- Naming conventions
- Migration strategy

Every backend implementation must follow this document.

---

# Database Goals

The LocalLens database must be able to:

- Store neighborhood information
- Store normalized metrics
- Calculate neighborhood scores
- Generate personalized scores
- Support AI summaries
- Support spatial queries
- Scale to millions of neighborhoods

---

# Database Technology

| Component | Choice |
|-----------|--------|
| Database | PostgreSQL 16 |
| Spatial Extension | PostGIS |
| ORM | SQLAlchemy |
| Migration Tool | Alembic |
| Python Driver | psycopg |

---

# Why PostgreSQL?

- ACID transactions
- Excellent indexing
- JSON support
- Spatial queries using PostGIS
- Mature ecosystem
- SQLAlchemy compatibility

---

# Why PostGIS?

LocalLens is a location intelligence platform.

PostGIS enables:

- Radius search
- Nearby hospitals
- Nearby schools
- Nearby metro stations
- Distance calculations
- Polygon queries
- Future heatmaps

---

# Database Architecture

```text
FastAPI
   │
SQLAlchemy ORM
   │
PostgreSQL
   │
PostGIS
```

---

# Naming Conventions

## Tables
- snake_case

## Columns
- snake_case

## Foreign Keys
- `<table>_id`

## Primary Keys
- `id` (UUID)

## Timestamps
- `created_at`
- `updated_at`

---

# Entity Relationship

```text
Neighborhood
├── Neighborhood Metrics
├── Neighborhood Scores
├── AI Summaries
└── Search Cache
```

---

# Tables

## neighborhoods

Stores every searchable neighborhood.

| Column | Type |
|--------|------|
| id | UUID (PK) |
| mapbox_id | TEXT UNIQUE |
| name | TEXT |
| city | TEXT |
| state | TEXT |
| country | TEXT |
| latitude | DOUBLE PRECISION |
| longitude | DOUBLE PRECISION |
| location | GEOMETRY(Point,4326) |
| created_at | TIMESTAMP |
| updated_at | TIMESTAMP |

Indexes:

- PRIMARY KEY(id)
- UNIQUE(mapbox_id)
- INDEX(name)
- INDEX(city)
- GiST(location)

---

## neighborhood_metrics

Stores normalized metrics.

| Column |
|---------|
| id |
| neighborhood_id |
| crime_score |
| education_score |
| healthcare_score |
| environment_score |
| transport_score |
| infrastructure_score |
| cost_of_living_score |
| last_updated |

---

## neighborhood_scores

Stores overall score.

| Column |
|---------|
| id |
| neighborhood_id |
| overall_score |
| score_version |
| generated_at |

---

## profile_weights

Stores weighting rules.

- Family
- Student
- Working Professional

Columns:

- id
- profile_name
- crime_weight
- education_weight
- healthcare_weight
- environment_weight
- transport_weight
- infrastructure_weight
- cost_of_living_weight

---

## ai_summaries

Stores AI-generated explanations.

Columns:

- id
- neighborhood_id
- profile_name
- summary
- model
- generated_at

---

## search_cache

Temporary Mapbox cache.

Columns:

- id
- query
- response (JSONB)
- expires_at

---

# Relationships

```text
neighborhoods
    │ 1
    ├──────── N neighborhood_metrics
    ├──────── N neighborhood_scores
    └──────── N ai_summaries
```

---

# Spatial Column

`geometry(Point,4326)`

Supports:

- Radius search
- Nearby searches
- Distance calculations
- Map rendering

---

# Index Strategy

## BTREE

- name
- city
- country

## GiST

- location

## GIN

- search_cache.response

---

# Score Pipeline

```text
Raw Metrics
      ↓
Normalization
      ↓
Weighted Score
      ↓
Personalization
      ↓
AI Summary
```

---

# Normalization Strategy

Every metric is normalized to a **0–100** scale before scoring.

---

# Personalization

The database stores profile weights only.

Example (Family):

- Safety: 35%
- Education: 25%
- Healthcare: 20%
- Transport: 10%
- Environment: 10%

The scoring service performs the final calculation.

---

# Data Sources

- Mapbox
- OpenStreetMap

Future:

- Government Open Data
- Crime APIs
- Education APIs
- Healthcare APIs
- Traffic APIs
- Pollution APIs

---

# Migration Strategy

## Version 1

- neighborhoods
- neighborhood_metrics
- neighborhood_scores
- profile_weights
- ai_summaries
- search_cache

## Version 2

- schools
- hospitals
- crime_reports
- transit_stations
- pollution

## Version 3

- comparisons
- analytics
- saved_searches

---

# Seed Data

- Sector 17, Chandigarh
- Sector 35, Chandigarh
- Koramangala, Bengaluru
- Whitefield, Bengaluru
- Bandra West, Mumbai
- Powai, Mumbai
- Connaught Place, Delhi
- Cyber City, Gurugram

---

# Constraints

- Every neighborhood must have a unique Mapbox ID.
- Every neighborhood must include coordinates.
- Every score must satisfy `0 ≤ score ≤ 100`.
- Every profile must exist before personalization.

---

# Future Expansion

- Authentication
- Saved neighborhoods
- Favorites
- Search history
- Enterprise datasets
- Batch processing
- Analytics
- Machine Learning models

---

# Summary

The MVP database separates:

- Location data
- Raw metrics
- Calculated scores
- Personalization rules
- AI summaries

This separation keeps the scoring engine independent from the underlying location data and allows the platform to evolve without major schema changes.
