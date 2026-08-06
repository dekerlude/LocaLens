# LocalLens AI Service

Version: 1.0 (MVP)

Status: Approved

Owner: AI Team

---

# Purpose

The AI Service is responsible for transforming structured neighborhood intelligence into clear, personalized, human-readable insights.

The AI Service **does not** calculate scores.

The AI Service **does not** retrieve data from the database.

The AI Service only explains existing data.

---

# Objectives

The AI Service should:

- Explain neighborhood scores
- Personalize explanations
- Highlight strengths
- Mention weaknesses honestly
- Generate concise summaries
- Avoid hallucinations
- Remain deterministic in structure

---

# Responsibilities

Responsible For

✓ AI-generated summaries

✓ Personalized explanations

✓ Recommendation reasoning

✓ Natural language formatting

✓ Prompt generation

✓ Response validation

Not Responsible For

✗ Score calculation

✗ Database queries

✗ User authentication

✗ Geocoding

✗ Data normalization

---

# Service Architecture

```
Frontend

↓

FastAPI Route

↓

AI Service

↓

Prompt Builder

↓

OpenAI Client

↓

LLM

↓

Structured Response

↓

Frontend
```

---

# Folder Structure

```
services/

└── ai_service.py

integrations/

└── openai.py

prompts/

├── summary_prompt.md

├── recommendation_prompt.md

└── comparison_prompt.md
```

---

# AI Workflow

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

Validation

↓

API Response
```

---

# Input Data

The AI Service receives only structured data.

Example

```json
{
    "name":"Sector 35",
    "overall_score":84,
    "profile":"family",
    "metrics":{
        "safety":91,
        "education":88,
        "healthcare":86,
        "transport":80,
        "environment":76
    }
}
```

---

# Output

```json
{
    "summary":"Sector 35 is an excellent choice for families because of its strong schools, healthcare access, and overall safety. Moderate traffic during peak hours slightly reduces convenience."
}
```

---

# AI Principles

Every summary should:

- Be factual
- Be concise
- Be personalized
- Be readable
- Mention positives
- Mention trade-offs
- Avoid unsupported claims

---

# Prompt Design

Prompt Structure

```
System Prompt

↓

Neighborhood Data

↓

Profile

↓

Rules

↓

LLM
```

---

# System Prompt

The AI should be instructed to:

- Never invent data
- Never calculate scores
- Never exaggerate
- Never recommend unsupported conclusions
- Only explain provided metrics

---

# Prompt Template

```
You are an AI neighborhood analyst.

Explain the neighborhood using only the provided metrics.

Keep the explanation under 150 words.

Mention strengths first.

Mention one or two weaknesses honestly.

Do not invent facts.

Do not mention metrics that were not provided.
```

---

# Personalization

Family

Focus on

- Safety
- Schools
- Hospitals
- Parks

---

Student

Focus on

- Universities
- Rent
- Transit
- Cafes

---

Professional

Focus on

- Commute
- Offices
- Transport
- Lifestyle

---

Future Profiles

- Retired
- Tourist
- Investor
- Digital Nomad

---

# Response Length

Target

80–150 words

Never exceed

200 words

---

# Hallucination Prevention

The AI must never:

- Invent crime rates
- Invent schools
- Invent hospitals
- Guess prices
- Guess rankings

Only explain supplied metrics.

---

# Error Handling

Possible Errors

AI timeout

Invalid response

Token limit

API unavailable

Fallback response

```json
{
    "summary":"AI summary is temporarily unavailable. Please try again."
}
```

---

# Retry Strategy

Attempt

1

↓

Failure

↓

Retry once

↓

Failure

↓

Return fallback

---

# Temperature

0.2

Reason

Stable outputs

Less randomness

---

# Max Tokens

300

---

# Model Configuration

Current

GPT-5

Future

Configurable through environment variables.

---

# Caching

AI summaries should be cached.

Cache Key

```
Neighborhood ID

+

Profile

+

Prompt Version
```

TTL

6 Hours

---

# Prompt Versioning

Every prompt must include a version.

Example

```
Prompt v1

Prompt v2

Prompt v3
```

---

# Logging

Log

- Prompt version
- Response time
- Token usage
- Model name
- Errors

Never log API keys.

---

# Performance Goals

Average

<3 seconds

Maximum

5 seconds

---

# Security

Never expose:

- OpenAI key
- Internal prompts
- Debug messages

---

# Future Improvements

- Streaming responses
- Multi-language summaries
- Comparison summaries
- Property recommendations
- Voice summaries
- Citation support

---

# Definition of Done

✓ AI explains scores

✓ No hallucinations

✓ Prompt versioned

✓ Cached

✓ Logged

✓ Stable responses

---

# Summary

The AI Service converts structured neighborhood intelligence into trustworthy, personalized explanations. It never performs calculations or database operations and exists solely to improve user understanding.