/**
 * API Response Types
 * Types for all backend API responses
 */

// Maps API Types
export interface MetricScore {
  name: string
  score: number
  description: string
}

export interface NeighborhoodBasic {
  id: number
  name: string
  city: string
  state: string
  latitude: number
  longitude: number
}

export interface SearchResponse {
  query: string
  results: NeighborhoodBasic[]
  count: number
}

export interface NeighborhoodResponse {
  id: number
  name: string
  city: string
  state: string
  latitude: number
  longitude: number
  population: number
  area_sqmi: number
  overall_score: number
  metrics: MetricScore[]
}

// Personalization API Types
export interface PersonalizationRequest {
  neighborhood_id: number
  priorities: string[]
}

export interface PersonalizedScoreResponse {
  personalizedScore: number
  factorBreakdown: Record<string, number>
  strongestFactors: string[]
  weakestFactors: string[]
}

// Summary API Types
export interface AISummaryRequest {
  neighborhood_id: number
  priorities: string[]
  personalizedScore: number
  factorBreakdown: Record<string, number>
}

export interface AISummaryResponse {
  summary: string
}

// Health Check
export interface HealthResponse {
  status: string
}
