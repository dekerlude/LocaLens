# LocalLens API Documentation

Version: 1.0 (MVP)

Status: Approved

Owner: Backend Team

---

# Overview

The LocalLens API powers the entire application.

Every piece of data displayed in the frontend comes from this API.

The API follows REST principles and returns JSON responses.

Current Version

v1

Base URL

http://localhost:8000/api/v1

Production

https://api.locallens.ai/api/v1

---

# API Goals

The API must be

- Fast
- Predictable
- RESTful
- Versioned
- Stateless
- Easy to document
- Easy to extend

---

# Architecture

```

Next.js Frontend

↓

API Layer (FastAPI)

↓

Services

↓

Repositories

↓

PostgreSQL + PostGIS

↓

External APIs

(Mapbox / OpenAI)

```

---

# API Design Principles

Every endpoint should

- Return JSON
- Be deterministic
- Validate inputs
- Never expose database models directly
- Return meaningful HTTP status codes
- Be documented using OpenAPI

---

# Versioning

Current

/api/v1/

Future

/api/v2/

Breaking changes must never be introduced into an existing version.

---

# Request Headers

Content-Type

application/json

Accept

application/json

Future

Authorization

Bearer <token>

(Authentication is not part of MVP.)

---

# Standard Response Format

Every successful response follows

```json
{
    "success": true,
    "data": {},
    "message": "Success"
}
```

---

Every failed response follows

```json
{
    "success": false,
    "error": {
        "code": "RESOURCE_NOT_FOUND",
        "message": "Neighborhood not found."
    }
}
```

---

# HTTP Status Codes

200 OK

201 Created

400 Bad Request

404 Not Found

422 Validation Error

429 Too Many Requests

500 Internal Server Error

---

# API Flow

```

Search

↓

Neighborhood

↓

Personalize

↓

AI Summary

```

This is the only supported workflow for MVP.

---

# Endpoints

---

# Health Check

GET

/api/v1/health

Purpose

Checks whether the backend is running.

Response

```json
{
  "success": true,
  "message": "API is healthy"
}
```

Status

200

---

# Search Neighborhood

GET

/api/v1/search

Description

Searches for neighborhoods using Mapbox Geocoding.

Query Parameters

| Parameter | Type | Required | Description |
|------------|------|----------|-------------|
| q | string | Yes | Search keyword |

Example

```

GET /api/v1/search?q=Sector 35 Chandigarh

```

Response

```json
{
    "success": true,
    "data": [
        {
            "id": "nb_001",
            "name": "Sector 35",
            "city": "Chandigarh",
            "state": "Chandigarh",
            "country": "India",
            "latitude": 30.7333,
            "longitude": 76.7794
        }
    ]
}
```

Possible Errors

400

Empty search

404

No neighborhood found

---

# Get Neighborhood

GET

/api/v1/neighborhood/{id}

Purpose

Returns all metrics and the overall Neighborhood Score.

Path Parameters

| Parameter | Description |
|------------|-------------|
| id | Neighborhood ID |

Example

```

GET /api/v1/neighborhood/nb_001

```

Response

```json
{
    "success": true,
    "data": {
        "id": "nb_001",
        "name": "Sector 35",
        "overall_score": 84,
        "metrics": {
            "safety": 91,
            "education": 89,
            "healthcare": 87,
            "environment": 76,
            "transport": 82,
            "infrastructure": 85
        }
    }
}
```

---

# Personalize Score

POST

/api/v1/personalize

Purpose

Calculates a personalized Neighborhood Score.

Request Body

```json
{
    "neighborhood_id":"nb_001",
    "profile":"family"
}
```

Allowed Profiles

Family

Student

Working Professional

Response

```json
{
    "success": true,
    "data": {
        "personalized_score": 91,
        "profile": "family"
    }
}
```

Validation

Invalid profile

422

Neighborhood not found

404

---

# Generate AI Summary

POST

/api/v1/summary

Purpose

Generates an AI explanation for the selected profile.

Request

```json
{
    "neighborhood_id":"nb_001",
    "profile":"family"
}
```

Response

```json
{
    "success": true,
    "data": {
        "summary":"Sector 35 is an excellent choice for families because of its strong education system, nearby hospitals, and safe environment. Moderate traffic during office hours slightly reduces convenience."
    }
}
```

---

# Profile Types

Current

family

student

professional

Future

retired

investor

tourist

digital_nomad

---

# Validation Rules

Search Query

Minimum

2 characters

Maximum

100 characters

Neighborhood ID

UUID

Profile

Must exist in profile_weights table

---

# Error Codes

| Code | Description |
|--------|------------|
| INVALID_QUERY | Invalid search query |
| NEIGHBORHOOD_NOT_FOUND | Area not found |
| INVALID_PROFILE | Profile does not exist |
| AI_SERVICE_ERROR | OpenAI request failed |
| MAPBOX_ERROR | Geocoding failed |
| INTERNAL_SERVER_ERROR | Unexpected backend error |

---

# Rate Limiting

Current

None

Future

100 requests/minute

Per IP

---

# Pagination

Current

Not required

Future

```http
?page=1

&limit=20
```

---

# Caching

Search Endpoint

Cached

24 Hours

Neighborhood

Cached

12 Hours

AI Summary

Cached

6 Hours

---

# Security

Current MVP

No authentication

Future

JWT Authentication

HTTPS only

Rate limiting

Request signing

---

# OpenAPI

FastAPI automatically generates

Swagger

```

/docs

```

Redoc

```

/redoc

```

Every endpoint must include

- Summary
- Description
- Tags
- Request Model
- Response Model
- Status Codes

---

# Future Endpoints

Neighborhood Comparison

GET

/api/v2/compare

Favorites

POST

/api/v2/favorites

Analytics

GET

/api/v2/analytics

Reviews

GET

/api/v2/reviews

Property Recommendations

GET

/api/v2/recommendations

---

# Endpoint Responsibility

| Endpoint | Responsibility |
|------------|----------------|
| /health | Backend status |
| /search | Find neighborhoods |
| /neighborhood/{id} | Metrics and score |
| /personalize | Personalized scoring |
| /summary | AI explanation |

---

# Complete User Flow

```

User Opens App

↓

GET /health

↓

GET /search

↓

GET /neighborhood/{id}

↓

POST /personalize

↓

POST /summary

↓

Display Results

```

---

# Definition of Done

The API is complete when

✓ All endpoints return valid JSON

✓ Validation is implemented

✓ Error handling is consistent

✓ Swagger documentation is complete

✓ Response time < 500ms (excluding AI generation)

✓ AI summaries generate successfully

✓ Frontend integrates without changes

---

# Future Improvements

JWT Authentication

Redis Cache

Background Workers

Batch Score Generation

Analytics API

GraphQL Support

Webhook Integrations

Enterprise API

---

# Summary

The LocalLens API is intentionally small for the MVP.

It exposes only five endpoints:

- Health Check
- Search Neighborhood
- Get Neighborhood
- Personalize Score
- Generate AI Summary

These endpoints support the complete user workflow while keeping the backend simple, maintainable, and scalable for future versions.