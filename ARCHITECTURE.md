# LocalLens System Architecture

Version: 1.0 (MVP)

Status: Approved

Owner: Engineering Team

---

# Purpose

This document defines the overall software architecture of LocalLens.

It explains:

- High-level system design
- Component interactions
- Data flow
- Service responsibilities
- Technology decisions
- Deployment architecture
- Scalability strategy
- Future evolution

This document is the architectural blueprint of the project.

---

# Vision

LocalLens is an AI-powered neighborhood intelligence platform that helps users make better location decisions through personalized scoring and AI-generated insights.

Rather than acting as a property marketplace, LocalLens focuses on answering one question:

> **"Is this neighborhood right for me?"**

The architecture is designed around this single workflow.

---

# Core Principles

The architecture follows five principles.

## 1. Simplicity

Every component should have one responsibility.

---

## 2. Modularity

Every service should be replaceable.

---

## 3. Scalability

The MVP should evolve without major rewrites.

---

## 4. Performance

Responses should be fast enough for interactive exploration.

---

## 5. Explainability

Every score must be traceable to measurable data.

---

# System Overview

```
                    User
                      │
                      ▼
          Next.js Frontend (React)
                      │
                      ▼
               FastAPI Backend
                      │
      ┌───────────────┼────────────────┐
      ▼               ▼                ▼
 Scoring Engine   AI Service     Search Service
      │               │                │
      ▼               ▼                ▼
 PostgreSQL      OpenAI API       Mapbox API
      │
      ▼
    PostGIS
```

---

# Application Layers

```
Presentation Layer

↓

API Layer

↓

Business Logic Layer

↓

Repository Layer

↓

Database Layer

↓

External Services
```

Each layer only communicates with the layer directly below it.

---

# User Workflow

```
Home

↓

Search Neighborhood

↓

Retrieve Neighborhood Data

↓

Generate Base Score

↓

Select User Profile

↓

Generate Personalized Score

↓

Generate AI Summary

↓

Display Results
```

This workflow represents the complete MVP.

---

# Frontend Architecture

Technology

- Next.js 15
- React
- TypeScript
- Tailwind CSS

Responsibilities

- User Interface
- Search Experience
- Dashboard Rendering
- Personalization Flow
- AI Summary Display

The frontend never performs score calculations.

---

# Backend Architecture

Technology

- FastAPI
- SQLAlchemy
- PostgreSQL
- PostGIS

Responsibilities

- Search
- Score Calculation
- Personalization
- AI Integration
- Data Validation
- API Responses

The backend owns all business logic.

---

# Database Layer

Technology

- PostgreSQL
- PostGIS

Responsibilities

- Store neighborhoods
- Store metrics
- Store scores
- Store AI summaries
- Spatial queries

---

# External Services

## Mapbox

Purpose

Neighborhood search

Geocoding

Coordinates

Autocomplete

---

## OpenAI

Purpose

Generate personalized explanations.

The AI never calculates scores.

It only explains them.

---

# Scoring Architecture

```
Raw Metrics

↓

Normalization

↓

Overall Score

↓

Profile Weights

↓

Personalized Score
```

Every score is deterministic.

Only the explanation is AI-generated.

---

# Personalization Flow

Example

```
Neighborhood Score

82

↓

Profile

Family

↓

Apply Weights

↓

91

↓

Generate Summary
```

Different profiles produce different results using the same underlying metrics.

---

# Search Flow

```
User

↓

Search Request

↓

FastAPI

↓

Mapbox

↓

Coordinates

↓

Database Lookup

↓

Neighborhood Data

↓

Frontend
```

---

# AI Flow

```
Neighborhood

↓

Metrics

↓

Profile

↓

Prompt Builder

↓

OpenAI

↓

Summary

↓

Frontend
```

The AI service receives structured data only.

It never queries the database directly.

---

# Component Responsibilities

| Component | Responsibility |
|------------|----------------|
| Frontend | User interaction |
| FastAPI | API layer |
| Search Service | Neighborhood discovery |
| Scoring Service | Score calculation |
| Personalization Service | Apply profile weights |
| AI Service | Generate explanations |
| Repository | Database access |
| PostgreSQL | Persistent storage |
| Mapbox | Geocoding |
| OpenAI | Natural language summaries |

---

# Folder Architecture

```
LocalLens/

├── app/
├── components/
├── hooks/
├── lib/
├── types/
│
├── backend/
│   ├── app/
│   ├── api/
│   ├── core/
│   ├── db/
│   ├── models/
│   ├── repositories/
│   ├── schemas/
│   ├── services/
│   ├── integrations/
│   └── utils/
│
├── docs/
└── database/
```

---

# Request Lifecycle

```
Browser

↓

Frontend

↓

FastAPI Route

↓

Validation

↓

Service

↓

Repository

↓

Database

↓

Repository

↓

Service

↓

JSON Response

↓

Frontend

↓

User
```

---

# Dependency Rules

Allowed

```
Route

↓

Service

↓

Repository

↓

Database
```

Forbidden

```
Route

↓

Database
```

Forbidden

```
Route

↓

OpenAI
```

Forbidden

```
Frontend

↓

Database
```

---

# Security Architecture

Current MVP

- HTTPS
- Environment variables
- Input validation

Future

- JWT Authentication
- Rate Limiting
- Request Signing
- API Gateway

---

# Error Flow

```
Client

↓

API

↓

Exception

↓

Global Handler

↓

JSON Error
```

Example

```json
{
  "success": false,
  "error": {
    "code": "NEIGHBORHOOD_NOT_FOUND",
    "message": "Neighborhood not found."
  }
}
```

---

# Performance Targets

| Component | Target |
|------------|---------|
| Search | <300ms |
| Neighborhood | <200ms |
| Score | <150ms |
| AI Summary | <5s |

---

# Scalability Strategy

Current

Single FastAPI application

Future

Split into:

- Search Service
- Scoring Service
- AI Service

Each service can scale independently.

---

# Caching Strategy

Future

Redis

Cache

- Search results
- Neighborhood metrics
- AI summaries

Benefits

- Lower latency
- Reduced API costs
- Better scalability

---

# Monitoring

Future

- Prometheus
- Grafana
- Sentry

Track

- Response times
- Error rates
- API usage
- AI latency

---

# Deployment Architecture

```
                Internet
                    │
                    ▼
             Reverse Proxy
                    │
          ┌─────────┴─────────┐
          ▼                   ▼
     Next.js App        FastAPI App
                              │
                     PostgreSQL + PostGIS
                              │
                    External APIs
                 (Mapbox / OpenAI)
```

Future

Docker

↓

GitHub Actions

↓

Cloud Deployment

---

# Future Architecture

As LocalLens grows:

```
Frontend

↓

API Gateway

├── Search Service

├── Scoring Service

├── AI Service

├── Analytics Service

└── Recommendation Service
```

Each service becomes independently deployable.

---

# Architecture Decisions

### ADR-001

Use FastAPI instead of Django.

Reason

Lightweight

Fast

Excellent API documentation

---

### ADR-002

Use PostgreSQL instead of MongoDB.

Reason

Structured relational data

PostGIS support

---

### ADR-003

Use SQLAlchemy ORM.

Reason

Type safety

Migrations

Maintainability

---

### ADR-004

Use OpenAI only for explanations.

Reason

Scores must remain deterministic.

---

### ADR-005

Use Mapbox only for search.

Reason

Reliable geocoding

Autocomplete

Coordinates

---

# Definition of Done

The architecture is complete when:

✓ Frontend follows documented workflow

✓ Backend implements API.md

✓ Database follows DATABASE.md

✓ Services follow BACKEND.md

✓ All data flows match this document

✓ Future features can be added without redesign

---

# Summary

LocalLens follows a layered, service-oriented architecture.

The frontend focuses on user experience.

The backend owns all business logic.

The database stores structured neighborhood intelligence.

External APIs enrich the experience without owning core business logic.

This architecture keeps the MVP simple while providing a clear path toward a scalable, production-ready platform.