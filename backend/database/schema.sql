-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- Neighborhoods table
CREATE TABLE neighborhoods (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  city VARCHAR(255) NOT NULL,
  state VARCHAR(255) NOT NULL,
  country VARCHAR(255) DEFAULT 'USA',
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  geom GEOMETRY(Point, 4326),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(name, city, state)
);

-- Create spatial index for faster queries
CREATE INDEX idx_neighborhoods_geom ON neighborhoods USING GIST(geom);

-- Scores table
CREATE TABLE scores (
  id SERIAL PRIMARY KEY,
  neighborhood_id INTEGER NOT NULL REFERENCES neighborhoods(id) ON DELETE CASCADE,
  overall_score DECIMAL(3, 1) NOT NULL,
  safety_score DECIMAL(3, 1) NOT NULL,
  connectivity_score DECIMAL(3, 1) NOT NULL,
  healthcare_score DECIMAL(3, 1) NOT NULL,
  education_score DECIMAL(3, 1) NOT NULL,
  environment_score DECIMAL(3, 1) NOT NULL,
  infrastructure_score DECIMAL(3, 1) NOT NULL,
  data_source VARCHAR(255),
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_scores_neighborhood_id ON scores(neighborhood_id);

-- Ensure all scores are between 0 and 100
ALTER TABLE scores
ADD CONSTRAINT check_overall_score CHECK (overall_score >= 0 AND overall_score <= 100),
ADD CONSTRAINT check_safety_score CHECK (safety_score >= 0 AND safety_score <= 100),
ADD CONSTRAINT check_connectivity_score CHECK (connectivity_score >= 0 AND connectivity_score <= 100),
ADD CONSTRAINT check_healthcare_score CHECK (healthcare_score >= 0 AND healthcare_score <= 100),
ADD CONSTRAINT check_education_score CHECK (education_score >= 0 AND education_score <= 100),
ADD CONSTRAINT check_environment_score CHECK (environment_score >= 0 AND environment_score <= 100),
ADD CONSTRAINT check_infrastructure_score CHECK (infrastructure_score >= 0 AND infrastructure_score <= 100);
