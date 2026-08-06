# LocalLens Backend Architecture

Version: 1.0 (MVP)

Status: Approved

Owner: Backend Team

---

# Purpose

This document defines the architecture of the LocalLens backend.

It explains:

- Project structure
- Layer responsibilities
- Request lifecycle
- Business logic organization
- Coding standards
- Folder conventions
- Integration strategy
- Dependency flow

Every backend contributor must follow this document.

---

# Backend Philosophy

The LocalLens backend follows a layered architecture.

Goals:

- Simple
- Modular
- Scalable
- Testable
- Maintainable

Business logic must never exist inside API routes.

---

# Technology Stack

| Component | Technology |
|------------|------------|
| Language | Python 3.12 |
| Framework | FastAPI |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Database | PostgreSQL |
| Spatial | PostGIS |
| Migrations | Alembic |
| AI | OpenAI API |
| Geocoding | Mapbox |
| Server | Uvicorn |

---

# Backend Folder Structure

```
backend/

│
├── app.py
│
├── api/
│   ├── routes/
│   │   ├── health.py
│   │   ├── search.py
│   │   ├── neighborhood.py
│   │   ├── personalize.py
│   │   └── summary.py
│   │
│   └── dependencies.py
│
├── core/
│   ├── config.py
│   ├── settings.py
│   └── security.py
│
├── db/
│   ├── session.py
│   ├── base.py
│   └── migrations/
│
├── models/
│   ├── neighborhood.py
│   ├── metric.py
│   ├── score.py
│   ├── summary.py
│   └── profile.py
│
├── schemas/
│   ├── neighborhood.py
│   ├── search.py
│   ├── score.py
│   ├── summary.py
│   └── profile.py
│
├── repositories/
│   ├── neighborhood_repository.py
│   ├── score_repository.py
│   └── summary_repository.py
│
├── services/
│   ├── search_service.py
│   ├── scoring_service.py
│   ├── personalization_service.py
│   ├── ai_service.py
│   └── mapbox_service.py
│
├── integrations/
│   ├── openai.py
│   └── mapbox.py
│
├── utils/
│   ├── logger.py
│   ├── exceptions.py
│   └── helpers.py
│
└── tests/
```

---

# Architecture Layers

```
Client

↓

FastAPI Router

↓

Service Layer

↓

Repository Layer

↓

Database

↓

PostgreSQL
```

---

# Request Lifecycle

```
Client Request

↓

FastAPI Route

↓

Validation (Pydantic)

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
```

---

# Layer Responsibilities

## API Layer

Responsible for:

- Receiving requests
- Returning responses
- Calling services
- HTTP status codes

Must NOT

- Query database
- Call OpenAI directly
- Perform calculations

---

## Service Layer

Responsible for

- Business logic
- Score calculation
- AI prompts
- Validation
- Combining data

Must NOT

- Return HTTP responses
- Write SQL

---

## Repository Layer

Responsible for

- Database queries
- Inserts
- Updates
- Deletes

Must NOT

- Calculate scores
- Generate AI summaries

---

## Models

Represents

Database tables.

One model

=

One table.

---

## Schemas

Represents

API request

and

API response.

These are Pydantic models.

---

# Dependency Flow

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
Repository

↓

OpenAI
```

---

# Business Logic

Business logic belongs only in

```
services/
```

Examples

- Score calculation

- Personalized weights

- AI prompt generation

- Data normalization

---

# Validation

Every request must use

Pydantic.

Example

```
SearchRequest

PersonalizationRequest

SummaryRequest
```

Never validate manually inside routes.

---

# Error Handling

Custom Exceptions

```
NeighborhoodNotFound

InvalidProfile

AIServiceError

MapboxError

ValidationError
```

Global Exception Handler

Returns

```
{
 "success":false,
 "error":{}
}
```

---

# Logging

Every request logs

Method

Endpoint

Duration

Status

Errors

Future

Request ID

Tracing

---

# Environment Variables

```
DATABASE_URL

OPENAI_API_KEY

MAPBOX_API_KEY

ENVIRONMENT

DEBUG
```

Never hardcode secrets.

---

# Configuration

All configuration lives inside

```
core/settings.py
```

Access using

```
settings.OPENAI_API_KEY
```

Never

```
os.getenv()
```

throughout the project.

---

# Database Session

Every request gets

its own SQLAlchemy session.

Pattern

```
Request

↓

Create Session

↓

Use Session

↓

Commit

↓

Close Session
```

---

# AI Integration

OpenAI is only called through

```
services/ai_service.py
```

Routes must never import OpenAI.

---

# Mapbox Integration

Only

```
services/mapbox_service.py
```

may communicate with Mapbox.

---

# Scoring Flow

```
Neighborhood

↓

Metrics

↓

Normalization

↓

Overall Score

↓

Personalization

↓

AI Summary
```

---

# Response Format

Every endpoint returns

```
{
 "success":true,
 "data":{},
 "message":"Success"
}
```

No endpoint returns raw ORM objects.

---

# Performance Goals

Search

<300ms

Neighborhood

<200ms

Personalized Score

<150ms

AI Summary

<5 seconds

---

# Code Style

PEP 8

Type hints

Docstrings

Small functions

Maximum

50 lines per function

Maximum

300 lines per file

---

# Testing Strategy

Unit Tests

Services

Repository Tests

API Tests

Integration Tests

Future

End-to-End Tests

---

# Security

Current MVP

No authentication

Future

JWT

HTTPS

Rate Limiting

Request Validation

Input Sanitization

---

# Future Improvements

Redis Cache

Background Workers

Celery

Analytics

Monitoring

Prometheus

Docker

CI/CD

Kubernetes

---

# Definition of Done

The backend is complete when:

✓ Every endpoint is implemented

✓ API.md is fully satisfied

✓ DATABASE.md schema is implemented

✓ Swagger documentation is generated

✓ All services are tested

✓ Database migrations run successfully

✓ AI integration works

✓ Frontend integrates without modification

---

# Backend Development Rules

Always:

✓ Keep routes thin

✓ Keep services independent

✓ Use repositories for database access

✓ Validate every request

✓ Return consistent responses

✓ Write reusable code

Never:

✗ Put SQL in routes

✗ Put AI calls in routes

✗ Return ORM models directly

✗ Hardcode API keys

✗ Duplicate business logic

---

# Summary

The LocalLens backend follows a clean layered architecture:

Client
↓

Router
↓

Service
↓

Repository
↓

Database

This architecture keeps the backend scalable, testable, and easy to maintain as the project evolves beyond the MVP.