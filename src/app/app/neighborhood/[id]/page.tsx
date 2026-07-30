"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { apiClient } from "@/lib/api";
import { NeighborhoodResponse } from "@/types/api";
import { Loader2, ChevronLeft, MapPin, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { containerVariants, itemVariants, fadeInUp } from "@/hooks/usePageAnimation";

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
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <Loader2 className="w-8 h-8 text-[#01472e] animate-spin" />
          <p className="text-[#01472e]/60 font-sans font-bold uppercase tracking-[0.2em] text-xs">
            Drawing urban grids...
          </p>
        </div>
      </div>
    );
  }

  if (error || !neighborhood) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="text-center max-w-md px-6">
          <p className="text-danger mb-6 font-sans font-medium">{error}</p>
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
    <div className="min-h-screen bg-bg-primary relative overflow-hidden pt-24 pb-20">
      
      {/* Structural lines overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-5 z-0">
        <div className="w-full h-full max-w-7xl mx-auto border-x border-[#01472e]" />
      </div>

      <motion.div
        className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header Navigation */}
        <motion.div variants={itemVariants} className="flex items-center gap-4 mb-12">
          <Button
            onClick={() => router.back()}
            variant="ghost"
            size="sm"
            className="gap-2 -ml-3 text-[#01472e]/70 hover:text-[#01472e]"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Search
          </Button>
        </motion.div>

        {/* Title Area */}
        <motion.div variants={itemVariants} className="mb-16 border-b border-[#01472e]/10 pb-12">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#01472e] mb-4 block">
            Neighborhood Profile
          </span>
          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-display uppercase tracking-tight leading-none text-[#01472e] mb-6">
            {neighborhood.name}
          </h1>
          <div className="flex items-center gap-2 text-base sm:text-lg text-[#01472e]/70 font-sans">
            <MapPin className="w-5 h-5 text-[#01472e]/50" />
            <span>
              {neighborhood.city}, {neighborhood.state}
            </span>
          </div>
        </motion.div>

        {/* Typographic Asymmetric Info Columns */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 border-b border-[#01472e]/10 pb-16 mb-20"
        >
          <div className="md:border-r border-[#01472e]/10 pr-6">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#01472e]/50 block mb-2">
              Overall Score
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-6xl font-display text-[#01472e]">{neighborhood.overall_score}</span>
              <span className="text-sm font-bold text-[#01472e]/40">/100</span>
            </div>
            <p className="text-xs text-[#01472e]/60 font-sans mt-3 leading-relaxed font-medium">
              Deterministic score calculated across 10 distinct urban categories.
            </p>
          </div>

          <div className="md:border-r border-[#01472e]/10 pr-6">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#01472e]/50 block mb-2">
              Total Population
            </span>
            <span className="text-6xl font-display text-[#01472e]">
              {(neighborhood.population / 1000000).toFixed(1)}
              <span className="text-2xl text-[#01472e]/50 ml-1">M</span>
            </span>
            <p className="text-xs text-[#01472e]/60 font-sans mt-3 leading-relaxed font-medium">
              Estimated census tract count for the current municipal block.
            </p>
          </div>

          <div className="md:border-r border-[#01472e]/10 pr-6">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#01472e]/50 block mb-2">
              Boundary Area
            </span>
            <span className="text-6xl font-display text-[#01472e]">
              {neighborhood.area_sqmi.toFixed(1)}
              <span className="text-2xl text-[#01472e]/50 ml-1">sqm</span>
            </span>
            <p className="text-xs text-[#01472e]/60 font-sans mt-3 leading-relaxed font-medium">
              Calculated square mileage within formal zone lines.
            </p>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#01472e]/50 block mb-2">
              Indicators
            </span>
            <span className="text-6xl font-display text-[#01472e]">
              {neighborhood.metrics.length}
            </span>
            <p className="text-xs text-[#01472e]/60 font-sans mt-3 leading-relaxed font-medium">
              Data dimensions surveyed under this assessment.
            </p>
          </div>
        </motion.div>

        {/* Metrics Section */}
        <section className="mb-24">
          <div className="border-t border-[#01472e]/10 pt-12 mb-12">
            <h2 className="text-2xl sm:text-3xl font-display uppercase tracking-wider text-[#01472e]">
              Urban Indicators
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {neighborhood.metrics.map((metric) => {
              return (
                <Card
                  key={metric.name}
                  className="p-8 flex flex-col justify-between border-[#01472e]/10 hover:border-[#01472e]/30 bg-[#fefae0] rounded-[2.5rem] shadow-sm hover:shadow-lg transition-all duration-500 ease-premium"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-[#01472e] font-sans">
                        {metric.name}
                      </h3>
                      <span className="text-3xl font-display text-[#01472e]">
                        {metric.score}
                      </span>
                    </div>

                    {/* Architectural custom thin progress line */}
                    <div className="w-full bg-[#01472e]/10 rounded-full h-1 mb-6 overflow-hidden">
                      <div
                        className="bg-[#01472e] h-full rounded-full transition-all duration-1000 ease-premium"
                        style={{ width: `${metric.score}%` }}
                      />
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#01472e]/70 leading-relaxed font-sans font-medium">
                    {metric.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* CTA Personalization block */}
        <motion.div
          className="bg-[#e9edc9] rounded-[5rem] p-12 sm:p-20 text-center border border-[#01472e]/10 shadow-lg"
          variants={fadeInUp}
        >
          <h2 className="text-3xl sm:text-5xl font-display uppercase text-[#01472e] mb-6">
            Weight by your priorities
          </h2>
          <p className="text-base text-[#01472e]/80 max-w-md mx-auto mb-10 font-sans">
            Adjust factor weights dynamically to calculate a personalized compatibility score.
          </p>
          <Button
            onClick={handlePersonalize}
            size="lg"
            className="shadow-md bg-[#01472e] text-[#fefae0] hover:bg-[#01472e]/90"
          >
            Personalize My Score <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>

      </motion.div>
    </div>
  );
}
