"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";
import { apiClient } from "@/lib/api";
import { NeighborhoodResponse } from "@/types/api";
import { Loader2, ChevronLeft, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GoogleMapView } from "@/components/map/GoogleMapView";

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
      <div className="min-h-screen bg-gradient-to-b from-primary/5 via-white to-gray-50 dark:from-primary/10 dark:via-gray-950 dark:to-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-gray-600 dark:text-gray-400">
            Loading neighborhood data...
          </p>
        </div>
      </div>
    );
  }

  if (error || !neighborhood) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-primary/5 via-white to-gray-50 dark:from-primary/10 dark:via-gray-950 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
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
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-white to-gray-50 dark:from-primary/10 dark:via-gray-950 dark:to-gray-900">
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
          <div className="flex items-center gap-2 text-xl text-gray-600 dark:text-gray-400 mb-6">
            <MapPin className="w-5 h-5" />
            <span>
              {neighborhood.city}, {neighborhood.state}
            </span>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="p-4 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Overall Score
              </p>
              <p className="text-3xl font-bold text-primary">
                {neighborhood.overall_score}/100
              </p>
            </Card>

            <Card className="p-4 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Population
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {(neighborhood.population / 1000000).toFixed(1)}M
              </p>
            </Card>

            <Card className="p-4 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Area
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {neighborhood.area_sqmi.toFixed(2)} sq mi
              </p>
            </Card>

            <Card className="p-4 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Metrics
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {neighborhood.metrics.length}
              </p>
            </Card>
          </div>
        </motion.div>

        {/* Metrics Breakdown */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Score Breakdown
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {neighborhood.metrics.map((metric, index) => (
              <motion.div
                key={metric.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
              >
                <Card className="p-6 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 h-full">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {metric.name}
                    </h3>
                    <span className="text-2xl font-bold text-primary">
                      {metric.score}
                    </span>
                  </div>

                  {/* Score Bar */}
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-3">
                    <motion.div
                      className="bg-primary rounded-full h-2"
                      initial={{ width: 0 }}
                      animate={{ width: `${metric.score}%` }}
                      transition={{ duration: 0.8, delay: 0.5 + index * 0.1 }}
                    />
                  </div>

                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {metric.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          className="text-center py-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <p className="text-gray-600 dark:text-gray-400 mb-6">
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

        {/* Map */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Location
          </h2>
          <div className="w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm">
            <GoogleMapView
              results={[{
                id: neighborhood.id,
                name: neighborhood.name,
                city: neighborhood.city,
                state: neighborhood.state,
                latitude: neighborhood.latitude,
                longitude: neighborhood.longitude,
              }]}
              selectedId={neighborhood.id}
              height="400px"
            />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
