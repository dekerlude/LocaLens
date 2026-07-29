"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ComparisonHeader } from "@/components/compare/ComparisonHeader";
import { ScoreComparison } from "@/components/compare/ScoreComparison";
import { CategoryComparison } from "@/components/compare/CategoryComparison";
import { NeighborhoodComparison } from "@/components/compare/NeighborhoodComparison";
import { ComparisonRecommendation } from "@/components/compare/ComparisonRecommendation";
import { ProfileSelector } from "@/components/dashboard/ProfileSelector";
import { getPersonalizedScore, DEMO_NEIGHBORHOODS } from "@/constants/demo-data";
import { UserProfile } from "@/constants/profiles";

export default function ComparePage() {
  const router = useRouter();
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);

  // Demo data: Brooklyn Heights vs Mission District
  const neighborhood1 = DEMO_NEIGHBORHOODS[0]; // Brooklyn Heights
  const neighborhood2 = DEMO_NEIGHBORHOODS[1]; // Mission District

  // Calculate personalized scores
  const score1Data = selectedProfile
    ? getPersonalizedScore(neighborhood1.baseScore, selectedProfile, neighborhood1.categoryScores)
    : null;
  const score2Data = selectedProfile
    ? getPersonalizedScore(neighborhood2.baseScore, selectedProfile, neighborhood2.categoryScores)
    : null;

  const profile1Score = score1Data ? score1Data.personalizedScore : neighborhood1.baseScore;
  const profile2Score = score2Data ? score2Data.personalizedScore : neighborhood2.baseScore;

  const winner = profile1Score > profile2Score ? 1 : profile2Score > profile1Score ? 2 : 0;

  // Category comparison data
  const categoryComparison = [
    { category: "SAFETY", score1: neighborhood1.categoryScores.SAFETY, score2: neighborhood2.categoryScores.SAFETY },
    { category: "CONNECTIVITY", score1: neighborhood1.categoryScores.CONNECTIVITY, score2: neighborhood2.categoryScores.CONNECTIVITY },
    { category: "HEALTHCARE", score1: neighborhood1.categoryScores.HEALTHCARE, score2: neighborhood2.categoryScores.HEALTHCARE },
    { category: "EDUCATION", score1: neighborhood1.categoryScores.EDUCATION, score2: neighborhood2.categoryScores.EDUCATION },
    { category: "ENVIRONMENT", score1: neighborhood1.categoryScores.ENVIRONMENT, score2: neighborhood2.categoryScores.ENVIRONMENT },
    { category: "INFRASTRUCTURE", score1: neighborhood1.categoryScores.INFRASTRUCTURE, score2: neighborhood2.categoryScores.INFRASTRUCTURE },
  ];

  // Stats for NeighborhoodComparison
  const stats1 = {
    population: neighborhood1.population,
    walkScore: 72,
    priceIndex: 85,
    transit: "Excellent",
    housing: "High-Rise Apartments",
    vibe: "Upscale & Historic",
  };

  const stats2 = {
    population: neighborhood2.population,
    walkScore: 89,
    priceIndex: 88,
    transit: "Excellent",
    housing: "Mixed-Use Residential",
    vibe: "Vibrant & Diverse",
  };

  // Recommendation content
  const recommendationText = selectedProfile
    ? `${winner === 1 ? neighborhood1.name : neighborhood2.name} stands out as the superior choice for ${selectedProfile}s. Based on comprehensive analysis of 6 key factors, this neighborhood aligns better with your lifestyle priorities and values.`
    : "Select a profile to view personalized recommendations.";

  const betterForItems = [
    { text: "Families seeking excellent schools and safety" },
    { text: "Professionals prioritizing work commute" },
    { text: "Those valuing community and neighborhood character" },
    { text: "People seeking established infrastructure" },
  ];

  const considerIfItems = [
    { text: "You require affordable housing options" },
    { text: "Nightlife and entertainment are priorities" },
    { text: "You need extensive public transportation" },
    { text: "Limited parking availability is a dealbreaker" },
  ];

  const handleShare = async () => {
    const text = `Check out this comparison: ${neighborhood1.name} vs ${neighborhood2.name}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Neighborhood Comparison",
          text,
          url: window.location.href,
        });
      } catch (err) {
        console.error("Share failed:", err);
      }
    } else {
      alert(text);
    }
  };

  const handleExport = () => {
    const csv = [
      ["Neighborhood", neighborhood1.name, neighborhood2.name],
      ["Overall Score", profile1Score, profile2Score],
      ["Safety", neighborhood1.categoryScores.SAFETY, neighborhood2.categoryScores.SAFETY],
      ["Connectivity", neighborhood1.categoryScores.CONNECTIVITY, neighborhood2.categoryScores.CONNECTIVITY],
      ["Healthcare", neighborhood1.categoryScores.HEALTHCARE, neighborhood2.categoryScores.HEALTHCARE],
      ["Education", neighborhood1.categoryScores.EDUCATION, neighborhood2.categoryScores.EDUCATION],
      ["Environment", neighborhood1.categoryScores.ENVIRONMENT, neighborhood2.categoryScores.ENVIRONMENT],
      ["Infrastructure", neighborhood1.categoryScores.INFRASTRUCTURE, neighborhood2.categoryScores.INFRASTRUCTURE],
    ]
      .map((row) => row.join(","))
      .join("\n");

    const element = document.createElement("a");
    element.setAttribute("href", `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`);
    element.setAttribute("download", `comparison-${neighborhood1.name.toLowerCase()}-vs-${neighborhood2.name.toLowerCase()}.csv`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50/50 to-gray-100/30 dark:from-gray-950 dark:via-primary/5 dark:to-gray-900 relative overflow-hidden">
      {/* Animated background elements */}
      <motion.div
        className="absolute inset-0 overflow-hidden pointer-events-none -z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <motion.div
          className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl"
          animate={{
            y: [0, -30, 0],
            x: [0, 30, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
          animate={{
            y: [0, 30, 0],
            x: [0, -30, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
        />
      </motion.div>

      {/* Header */}
      <ComparisonHeader
        neighborhood1={neighborhood1.name}
        neighborhood2={neighborhood2.name}
        onBack={() => router.push("/app")}
        onShare={handleShare}
        onExport={handleExport}
      />

      {/* Main content */}
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-12 sm:py-16 md:py-20 space-y-16 sm:space-y-20"
      >
        {/* Overall Score Comparison */}
        <ScoreComparison
          name1={neighborhood1.name}
          score1={profile1Score}
          name2={neighborhood2.name}
          score2={profile2Score}
        />

        {/* Profile Selector */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="space-y-6"
        >
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Personalize for Your Needs
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Select your profile to see tailored recommendations
            </p>
          </div>

          <ProfileSelector
            selectedProfile={selectedProfile}
            onSelect={setSelectedProfile}
          />
        </motion.section>

        {/* Category Breakdown */}
        <CategoryComparison categories={categoryComparison} />

        {/* Neighborhood Characteristics */}
        <NeighborhoodComparison
          name1={neighborhood1.name}
          stats1={stats1}
          name2={neighborhood2.name}
          stats2={stats2}
        />

        {/* AI Recommendation */}
        {selectedProfile && winner !== 0 && (
          <ComparisonRecommendation
            neighborhood1={neighborhood1.name}
            neighborhood2={neighborhood2.name}
            winner={winner as 1 | 2}
            recommendation={recommendationText}
            betterFor={betterForItems}
            considerIf={considerIfItems}
            profile={selectedProfile}
          />
        )}
      </motion.main>
    </div>
  );
}
