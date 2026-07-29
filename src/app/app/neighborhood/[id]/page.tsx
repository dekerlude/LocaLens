"use client";

import { useState, useEffect, Suspense, lazy } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";
import { DEMO_NEIGHBORHOODS, getPersonalizedScore } from "@/constants/demo-data";
import { UserProfile } from "@/constants/profiles";
import {
  DashboardHeader,
  NeighborhoodStats,
  ScoreCategoryBreakdown,
  ProfileSelector,
  AISummaryCard,
  QuickActions,
} from "@/components/dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocalStorage } from "@/hooks/useLocalStorage";

const MapPreview = lazy(() => import("@/components/dashboard").then(m => ({ default: m.MapPreview })));
const RecentSearches = lazy(() => import("@/components/dashboard").then(m => ({ default: m.RecentSearches })));

interface CategoryScore {
  category: string;
  score: number;
  rawScore?: number;
  delta?: number;
}

interface RecentSearch {
  id: string;
  name: string;
  location: string;
  timestamp: Date;
}

export default function NeighborhoodDashboard() {
  const router = useRouter();
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const [neighborhood, setNeighborhood] = useState(
    DEMO_NEIGHBORHOODS.find((n) => n.id === id) || DEMO_NEIGHBORHOODS[0]
  );
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(
    null
  );
  const [categoryScores, setCategoryScores] = useState<CategoryScore[]>([]);
  const [summary, setSummary] = useState("");
  const [loadingScore, setLoadingScore] = useState(true);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [recentSearches, setRecentSearches] = useLocalStorage<RecentSearch[]>(
    "recentSearches",
    []
  );

  useEffect(() => {
    setLoadingScore(true);
    const timer = setTimeout(() => {
      const scores: CategoryScore[] = Object.entries(
        neighborhood.categoryScores
      ).map(([category, score]) => ({
        category,
        score,
        rawScore: score,
        delta: 0,
      }));
      setCategoryScores(scores);
      setLoadingScore(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [neighborhood]);

  useEffect(() => {
    const exists = recentSearches.some((s) => s.id === neighborhood.id);
    if (!exists) {
      const newSearch: RecentSearch = {
        id: neighborhood.id,
        name: neighborhood.name,
        location: neighborhood.location,
        timestamp: new Date(),
      };
      setRecentSearches([newSearch, ...recentSearches.slice(0, 4)]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [neighborhood.id, neighborhood.name, neighborhood.location]);

  const handleProfileSelect = (profile: UserProfile) => {
    setSelectedProfile(profile);
    setLoadingSummary(true);

    const timer = setTimeout(() => {
      const personalized = getPersonalizedScore(
        neighborhood.baseScore,
        profile,
        neighborhood.categoryScores
      );

      const updatedScores: CategoryScore[] = categoryScores.map((cat) => ({
        ...cat,
        rawScore: cat.score,
        score: Math.round(cat.score * (1 + (personalized.delta / 100) * 0.3)),
        delta:
          Math.round(cat.score * (1 + (personalized.delta / 100) * 0.3)) -
          cat.score,
      }));

      setCategoryScores(updatedScores);
      setSummary(personalized.summary);
      setLoadingSummary(false);
    }, 1500);

    return () => clearTimeout(timer);
  };

  const handleSearchNew = () => {
    router.push("/app");
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${neighborhood.name} - LocalLens Score`,
        text: `Check out the LocalLens score for ${neighborhood.name}: ${neighborhood.baseScore}/100`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  const handleExport = () => {
    const content = `
LocalLens Report: ${neighborhood.name}

Overall Score: ${neighborhood.baseScore}/100

Categories:
${categoryScores.map((c) => `${c.category}: ${c.score}/100`).join("\n")}

Selected Profile: ${selectedProfile || "None"}

Summary:
${summary}

Generated: ${new Date().toLocaleDateString()}
    `;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${neighborhood.name}-score.txt`;
    a.click();
  };

  const handleViewMap = () => {
    const mapsUrl = `https://www.google.com/maps/@${neighborhood.id}`;
    window.open(mapsUrl, "_blank");
  };

  const handleRecentSearchSelect = (id: string) => {
    const selected = DEMO_NEIGHBORHOODS.find((n) => n.id === id);
    if (selected) {
      setNeighborhood(selected);
      setSelectedProfile(null);
      setSummary("");
    }
  };

  const handleClearSearch = (id: string) => {
    setRecentSearches(recentSearches.filter((s) => s.id !== id));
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

      <DashboardHeader
        neighborhoodName={neighborhood.name}
        location={neighborhood.location}
        state={neighborhood.state}
        onBack={handleSearchNew}
        onShare={handleShare}
      />

      <main className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-12 sm:py-16 md:py-20">
        <div className="space-y-16 sm:space-y-20">
          {loadingScore ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="rounded-lg">
                  <Skeleton className="h-48 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <NeighborhoodStats
              score={neighborhood.baseScore}
              population={neighborhood.population}
              walkScore={72}
              priceIndex={85}
            />
          )}

          {loadingScore ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-64" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-40 w-full" />
                ))}
              </div>
            </div>
          ) : (
            <ScoreCategoryBreakdown
              scores={categoryScores}
              showComparison={selectedProfile !== null}
            />
          )}

          <ProfileSelector
            selectedProfile={selectedProfile}
            onSelect={handleProfileSelect}
            loading={loadingSummary}
          />

          {selectedProfile && (
            <AISummaryCard
              summary={summary}
              profile={selectedProfile}
              loading={loadingSummary}
            />
          )}

          <QuickActions
            onSearchNew={handleSearchNew}
            onShare={handleShare}
            onExport={handleExport}
            onViewMap={handleViewMap}
          />

          <Suspense fallback={<div className="h-80 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />}>
            <MapPreview
              latitude={40.6782}
              longitude={-73.9442}
              neighborhoodName={neighborhood.name}
              onViewFullMap={handleViewMap}
            />
          </Suspense>

          {recentSearches.length > 0 && (
            <Suspense fallback={<div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>}>
              <RecentSearches
                searches={recentSearches}
                onSelect={handleRecentSearchSelect}
                onClear={handleClearSearch}
                maxItems={5}
              />
            </Suspense>
          )}
        </div>
      </main>
    </div>
  );
}
