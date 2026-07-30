"use client";

// Mock data examples for different profiles and neighborhoods

export const FAMILY_BROOKLYN_SUMMARY = {
  summary:
    "Brooklyn Heights stands out as an excellent residential area with strong infrastructure, exceptional schools, and a vibrant yet family-friendly community. The neighborhood benefits from strategic location near major employment hubs while maintaining a residential character.",
  confidence: 92,
  pros: [
    "Top-rated schools with PS 8 in top 5% state rankings",
    "Low crime rate (15% below NYC average)",
    "Excellent healthcare access with 3 major hospitals nearby",
    "Well-maintained parks and green spaces (Cadman Plaza, Brooklyn Bridge Park)",
    "Strong walkability score with efficient public transit",
    "Diverse dining and cultural institutions",
  ],
  cons: [
    "High cost of living (median rent $2,200+ for 1BR)",
    "Limited parking availability during peak hours",
    "Traffic congestion during morning/evening commutes",
    "Limited nightlife compared to nearby neighborhoods",
    "Noise from elevated traffic on main corridors",
    "Fewer affordable housing options",
  ],
  recommendation:
    "Highly recommended for families seeking excellent schools and safety. Consider for: growing families, professionals prioritizing education, those with school-age children. Less suitable for: young professionals seeking nightlife, budget-conscious renters, car-dependent commuters.",
  profile: "FAMILY" as const,
  score: 91,
};

export const STUDENT_MISSION_DISTRICT_SUMMARY = {
  summary:
    "Mission District is a vibrant, energetic neighborhood ideal for young professionals and students. Known for its affordability, excellent transit connectivity, and thriving cultural scene with diverse dining, arts, and nightlife options. The neighborhood offers an authentic urban lifestyle with strong community vibrancy.",
  confidence: 85,
  pros: [
    "Highly affordable housing compared to surrounding neighborhoods",
    "Excellent public transit with BART/Muni access",
    "Vibrant nightlife, bars, and entertainment venues",
    "World-class dining from diverse cuisines",
    "Strong arts and cultural scene with galleries and street art",
    "Young, diverse, and walkable community",
  ],
  cons: [
    "Higher property crime rates than surrounding areas",
    "Noise and congestion, especially on weekends",
    "Expensive dining and nightlife activities",
    "Limited family-oriented amenities",
    "Street homelessness in certain areas",
    "Gentrification causing long-time resident displacement",
  ],
  recommendation:
    "Perfect for students and young professionals on a budget seeking vibrant urban lifestyle. Best for: students, young professionals (20s-30s), those prioritizing nightlife and culture. Consider carefully if: you have families, prioritize safety, prefer quiet neighborhoods, need parking.",
  profile: "STUDENT" as const,
  score: 78,
};

export const PROFESSIONAL_CAPITOL_HILL_SUMMARY = {
  summary:
    "Capitol Hill offers the ideal balance of professional connectivity, modern urban living, and an energetic social scene. Excellent transit access to downtown employment centers combined with walkable streets filled with restaurants, bars, and cultural venues makes this neighborhood perfect for career-focused professionals.",
  confidence: 88,
  pros: [
    "Fast commute to downtown Seattle (10-15 minutes by transit/bike)",
    "Walkable neighborhood with excellent restaurants and bars",
    "Strong job market nearby with tech and finance headquarters",
    "Vibrant nightlife and entertainment options",
    "Young, educated, and professional demographic",
    "Good walkability score and bikeable infrastructure",
  ],
  cons: [
    "Premium rent prices ($1,800+ for 1BR apartment)",
    "Nightlife noise, especially Thursday-Sunday evenings",
    "Crowded during peak hours and weekends",
    "Limited family amenities and fewer schools",
    "Traffic congestion during commute times",
    "Parking expensive and hard to find",
  ],
  recommendation:
    "Excellent for ambitious professionals seeking career growth and active social life. Ideal for: young professionals, those with short commutes, people prioritizing career access and nightlife. Reconsider if: you have children, prefer quiet neighborhoods, on strict budget, need reliable parking.",
  profile: "PROFESSIONAL" as const,
  score: 85,
};

export const LOWCONF_EMERGING_SUMMARY = {
  summary:
    "This emerging neighborhood shows promise with ongoing development projects and changing demographics. The area is currently experiencing significant transformation with new transit connections and commercial development planned. Current conditions suggest potential for growth, but projects remain incomplete and future outcomes uncertain.",
  confidence: 62,
  pros: [
    "Rapidly improving transit infrastructure (new station opening 2025)",
    "Affordable housing compared to established neighborhoods",
    "Active community development initiatives",
    "Emerging food scene with new restaurants",
    "Planned parks and public spaces under construction",
  ],
  cons: [
    "Incomplete infrastructure and ongoing construction",
    "Safety concerns in some blocks during transition",
    "Limited essential services currently available",
    "Uncertainty about gentrification timeline",
    "Fewer established schools and healthcare facilities",
    "Unpredictable neighborhood character during development",
  ],
  recommendation:
    "Consider if: you're budget-conscious and can tolerate transition, you're betting on neighborhood growth. Avoid if: you need stable infrastructure now, prefer established neighborhoods, want guaranteed safety metrics, have families with school needs.",
  profile: "PROFESSIONAL" as const,
  score: 65,
};

// Example of how to use in a component:
/*
import { AIRefinedSummary } from "@/components/dashboard/AIRefinedSummary";
import { FAMILY_BROOKLYN_SUMMARY } from "@/components/dashboard/AIRefinedSummary.stories";

export function DashboardExample() {
  return <AIRefinedSummary data={FAMILY_BROOKLYN_SUMMARY} />;
}
*/
