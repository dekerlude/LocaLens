"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";
import { apiClient } from "@/lib/api";
import { NeighborhoodResponse } from "@/types/api";
import { Loader2, ChevronLeft, MapPin } from "lucide-react";
import { AmbientBackground } from "@/components/common/AmbientBackground";
import { GlowCard } from "@/components/common/GlowCard";
import { Button } from "@/components/ui/button";

export default function NeighborhoodPage() {
  const router = useRouter();
  const params = useParams();
  const neighborhoodId = typeof params.id === "string" ? parseInt(params.id) : null;

  const [neighborhood, setNeighborhood] = useState<NeighborhoodResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNeighborhood = async () => {
      if (!neighborhoodId) {
        setError("Invalid neighborhood ID");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await apiClient.get<NeighborhoodResponse>(
          `/api/maps/neighborhood/${neighborhoodId}`
        );
        setNeighborhood(response.data);
      } catch (err: any) {
        console.error("Failed to fetch neighborhood:", err);
        setError(
          err.response?.data?.detail ||
          "Failed to load neighborhood. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchNeighborhood();
  }, [neighborhoodId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-primary via-secondary to-tertiary flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-primary-hover animate-spin" />
          <p className="text-text-secondary">
            Loading neighborhood data...
          </p>
        </div>
      </div>
    );
  }

  if (error || !neighborhood) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-primary via-secondary to-tertiary flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-danger mb-4">{error}</p>
          <Button onClick={() => router.back()} variant="outline">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const handlePersonalize = () => {
    router.push(`/personalize?neighborhoodId=${neighborhoodId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-white to-gray-50 dark:from-primary/10 dark:via-gray-950 dark:to-gray-900 relative overflow-hidden">
      <AmbientBackground />
      <motion.div
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            onClick={() => router.back()}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </Button>
        </div>

        {/* Neighborhood Info */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-2">
            {neighborhood.name}
          </h1>
          <div className="flex items-center gap-2 text-xl text-text-secondary mb-6">
            <MapPin className="w-5 h-5" />
            <span>
              {neighborhood.city}, {neighborhood.state}
            </span>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            <GlowCard glowColor="primary" glowIntensity="soft" className="p-6">
              <p className="text-xs font-medium text-text-secondary uppercase tracking-wide mb-2">
                Overall Score
              </p>
              <p className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                {neighborhood.overall_score}
              </p>
              <p className="text-xs text-text-tertiary mt-1">/100</p>
            </GlowCard>

            <GlowCard glowColor="info" glowIntensity="soft" className="p-6">
              <p className="text-xs font-medium text-text-secondary uppercase tracking-wide mb-2">
                Population
              </p>
              <p className="text-3xl font-bold text-text-primary">
                {(neighborhood.population / 1000000).toFixed(1)}M
              </p>
            </GlowCard>

            <GlowCard glowColor="success" glowIntensity="soft" className="p-6">
              <p className="text-xs font-medium text-text-secondary uppercase tracking-wide mb-2">
                Area
              </p>
              <p className="text-3xl font-bold text-text-primary">
                {neighborhood.area_sqmi.toFixed(2)} <span className="text-lg">sq mi</span>
              </p>
            </GlowCard>

            <GlowCard glowColor="warning" glowIntensity="soft" className="p-6">
              <p className="text-xs font-medium text-text-secondary uppercase tracking-wide mb-2">
                Categories
              </p>
              <p className="text-3xl font-bold text-text-primary">
                {neighborhood.metrics.length}
              </p>
            </GlowCard>
          </div>
        </motion.div>

        {/* Metrics Breakdown */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h2 className="text-3xl font-bold text-text-primary mb-8">
            Category Scores
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {neighborhood.metrics.map((metric, index) => {
              let glowColor: "primary" | "success" | "warning" | "danger" | "info" = "primary";
              if (metric.score >= 80) glowColor = "success";
              else if (metric.score >= 60) glowColor = "warning";
              else if (metric.score < 40) glowColor = "danger";

              return (
                <motion.div
                  key={metric.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                >
                  <GlowCard glowColor={glowColor} glowIntensity="soft" className="p-6 h-full flex flex-col">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-base font-semibold text-text-primary flex-1">
                        {metric.name}
                      </h3>
                      <span className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent ml-2">
                        {metric.score}
                      </span>
                    </div>

                    {/* Score Bar */}
                    <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2.5 mb-4">
                      <motion.div
                        className="bg-gradient-primary rounded-full h-2.5"
                        initial={{ width: 0 }}
                        animate={{ width: `${metric.score}%` }}
                        transition={{ duration: 0.8, delay: 0.5 + index * 0.1 }}
                      />
                    </div>

                    <p className="text-sm text-text-secondary flex-1">
                      {metric.description}
                    </p>
                  </GlowCard>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          className="text-center py-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <p className="text-text-secondary mb-6">
            Get a personalized score based on your priorities
          </p>
          <Button
            onClick={handlePersonalize}
            size="lg"
            className="gap-2"
          >
            Personalize My Score
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
