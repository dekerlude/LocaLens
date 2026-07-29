# LocalLens Deployment Guide

Version: 1.0 (MVP)

Status: Approved

Owner: DevOps Team

---

# Purpose

This document defines how LocalLens is developed, deployed, monitored, and maintained across different environments.

It covers:

- Development environments
- Environment variables
- Docker
- Database deployment
- CI/CD
- Production deployment
- Monitoring
- Logging
- Scaling
- Backup strategy
- Disaster recovery

---

# Deployment Goals

The deployment pipeline should be:

- Reliable
- Repeatable
- Automated
- Secure
- Easy to reproduce

Every deployment should produce identical results.

---

# Deployment Architecture

```

Developer Laptop

↓

GitHub Repository

↓

GitHub Actions

↓

Docker Build

↓

Cloud Deployment

↓

Production

```

---

# Environments

LocalLens uses four deployment environments.

| Environment | Purpose |
|------------|----------|
| Local | Development |
| Development | Team integration |
| Staging | Final testing |
| Production | Live users |

---

# Environment Flow

```

Developer

↓

Local

↓

Git Push

↓

Development

↓

Pull Request

↓

Staging

↓

Approval

↓

Production

```

---

# Technology Stack

| Component | Technology |
|------------|------------|
| Frontend | Next.js |
| Backend | FastAPI |
| Database | PostgreSQL |
| Spatial | PostGIS |
| Containerization | Docker |
| CI/CD | GitHub Actions |
| Reverse Proxy | Nginx |
| Monitoring | Prometheus |
| Dashboards | Grafana |
| Error Tracking | Sentry |

---

# Infrastructure

```

Internet

↓

Nginx

↓

Next.js

↓

FastAPI

↓

PostgreSQL

↓

PostGIS

```

---

# Local Development

Requirements

- Python 3.12
- Node.js 22+
- PostgreSQL 16+
- Docker Desktop
- Git

---

# Local Startup

Frontend

```

npm install

npm run dev

```

Backend

```

python -m venv .venv

source .venv/bin/activate

pip install -r requirements.txt

uvicorn app.main:app --reload

```

Database

```

docker compose up postgres

```

---

# Environment Variables

Frontend

```

NEXT_PUBLIC_API_URL

NEXT_PUBLIC_MAPBOX_KEY

```

Backend

```

DATABASE_URL

OPENAI_API_KEY

MAPBOX_API_KEY

SECRET_KEY

ENVIRONMENT

DEBUG

```

Never commit `.env` files.

---

# Docker Structure

```

docker/

├── frontend.Dockerfile

├── backend.Dockerfile

├── nginx.conf

└── docker-compose.yml

```

---

# Docker Compose

Services

- frontend
- backend
- postgres
- nginx

Future

- redis
- prometheus
- grafana

---

# Database Deployment

Migration Tool

Alembic

Deployment Process

```

Deploy Backend

↓

Run Alembic Migration

↓

Verify Schema

↓

Application Ready

```

Database migrations must never be performed manually.

---

# CI/CD Pipeline

Trigger

```

Git Push

↓

GitHub Actions

```

Pipeline

```

Checkout

↓

Install Dependencies

↓

Lint

↓

Run Tests

↓

Build Docker Images

↓

Deploy

```

---

# Branch Strategy

```

main

↓

develop

↓

feature/*

↓

bugfix/*

↓

hotfix/*

```

Only the `main` branch is deployed to Production.

---

# Pull Request Requirements

Before merge:

✓ All tests pass

✓ Code review approved

✓ Lint passes

✓ Build succeeds

✓ Documentation updated

---

# Secrets Management

Store secrets in:

- GitHub Secrets
- Cloud Secret Manager

Never store secrets:

- Git repository
- Source code
- Docker images

---

# Production Configuration

Debug

```

False

```

HTTPS

Enabled

Security Headers

Enabled

Compression

Enabled

Logging

Enabled

---

# Logging

Log

- Requests
- Errors
- AI calls
- Database errors
- Deployment events

Do not log

- Passwords
- API keys
- Tokens

---

# Monitoring

Metrics

- CPU
- Memory
- API latency
- Error rate
- Database connections
- AI response time

---

# Health Checks

Backend

```

GET /api/v1/health

```

Frontend

```

/

```

Database

Connection verification

---

# Backup Strategy

Database

Daily backup

Retention

30 days

Backup includes

- Neighborhoods
- Scores
- User profiles
- AI cache

---

# Restore Strategy

```

Stop Services

↓

Restore Database

↓

Run Verification

↓

Restart Services

```

---

# Scaling Strategy

Current

Single server

Future

```

Load Balancer

↓

FastAPI Instance 1

FastAPI Instance 2

FastAPI Instance 3

↓

Shared PostgreSQL

↓

Redis Cache

```

---

# Static Assets

Frontend assets

Served by

Next.js

Future

CDN

---

# Redis (Future)

Cache

- Search results
- Neighborhood data
- AI summaries

Benefits

- Faster responses
- Lower API costs
- Reduced database load

---

# Deployment Checklist

Before deployment

✓ Tests passing

✓ Docker builds successfully

✓ Database migrations ready

✓ Environment variables configured

✓ Secrets verified

Deployment

✓ Deploy backend

✓ Run migrations

✓ Deploy frontend

✓ Verify health checks

After deployment

✓ Smoke test

✓ Verify logs

✓ Verify metrics

✓ Confirm AI responses

---

# Rollback Strategy

If deployment fails

```

Detect Failure

↓

Rollback Previous Image

↓

Restore Database (if required)

↓

Notify Team

```

Deployments should be reversible.

---

# Disaster Recovery

If infrastructure fails

- Restore latest backup
- Redeploy containers
- Restore environment variables
- Verify health endpoints

Recovery Time Objective (RTO)

<30 minutes

Recovery Point Objective (RPO)

<24 hours

---

# Security

Production

- HTTPS only
- Secure cookies
- Environment secrets
- Input validation
- Rate limiting
- CORS configuration

Future

- JWT Authentication
- API Gateway
- WAF
- DDoS Protection

---

# GitHub Actions Workflow

```

Push

↓

Install

↓

Lint

↓

Test

↓

Build

↓

Deploy

↓

Health Check

↓

Notify

```

---

# Deployment Frequency

Development

Continuous

Staging

Daily

Production

Manual approval

---

# Future Infrastructure

```

Users

↓

Cloudflare

↓

Load Balancer

↓

Frontend Cluster

↓

Backend Cluster

↓

Redis

↓

PostgreSQL

↓

PostGIS

↓

Object Storage

↓

Monitoring Stack
```

---

# Definition of Done

Deployment is complete when:

✓ Frontend is accessible

✓ Backend health endpoint returns 200

✓ Database migrations succeed

✓ AI service responds

✓ Search works

✓ Logs are collected

✓ Monitoring dashboards are active

✓ Backup jobs are scheduled

---

# Summary

The LocalLens deployment strategy emphasizes reliability, automation, and scalability. Every deployment follows the same pipeline—from development to production—using GitHub Actions, Docker, PostgreSQL, and FastAPI. The architecture supports rapid iteration during the MVP while providing a clear path toward a highly available production environment.