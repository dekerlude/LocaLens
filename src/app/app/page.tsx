"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/lib/api";
import { SearchResponse, NeighborhoodBasic } from "@/types/api";
import { Search, MapPin, ChevronRight, Loader2 } from "lucide-react";
import { AmbientBackground } from "@/components/common/AmbientBackground";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function AppHome() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchResults, setSearchResults] = useState<NeighborhoodBasic[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (searchQuery: string) => {
    setQuery(searchQuery);

    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setShowSuggestions(true);

    try {
      const response = await apiClient.get<SearchResponse>("/api/maps/search", {
        params: { q: searchQuery },
      });
      setSearchResults(response.data.results);
    } catch (err: any) {
      console.error("Search error:", err);
      setError(
        err.response?.data?.detail ||
        "Failed to search neighborhoods. Please try again."
      );
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (id: number) => {
    router.push(`/app/neighborhood/${id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-white to-gray-50 dark:from-primary/10 dark:via-gray-950 dark:to-gray-900 relative overflow-hidden">
      <AmbientBackground />

      <motion.div
        className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="mb-12 text-center" variants={itemVariants}>
          <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mb-4">
            Find Your Neighborhood
          </h1>
          <p className="text-text-secondary text-lg">
            Search and discover neighborhoods that match your lifestyle
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          className="relative max-w-2xl mx-auto mb-12"
          variants={itemVariants}
        >
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-primary opacity-0 group-focus-within:opacity-100 rounded-xl blur transition duration-300 -z-10" />
            <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-secondary/80 rounded-xl -z-10" />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary pointer-events-none" />
            <input
              type="text"
              placeholder="Search neighborhoods, cities, or addresses..."
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => query && setShowSuggestions(true)}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-transparent bg-transparent text-text-primary placeholder-text-tertiary focus:outline-none transition-all duration-300"
            />
            {isLoading && (
              <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary animate-spin" />
            )}
          </div>

          {/* Search Results Dropdown */}
          {showSuggestions && (
            <motion.div
              className="absolute top-full left-0 right-0 mt-3 bg-primary/95 border border-border/30 rounded-xl shadow-2xl z-50 max-h-96 overflow-y-auto"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {error && (
                <div className="p-4 text-danger">
                  {error}
                </div>
              )}
              {isLoading && (
                <div className="p-4 text-center text-text-secondary">
                  Searching...
                </div>
              )}
              {!isLoading && searchResults.length === 0 && query && (
                <div className="p-4 text-center text-text-secondary">
                  No neighborhoods found for &quot;{query}&quot;
                </div>
              )}
              {searchResults.map((neighborhood) => (
                <motion.button
                  key={neighborhood.id}
                  onClick={() => handleSelect(neighborhood.id)}
                  className="w-full text-left px-4 py-3 hover:bg-primary-hover/20 border-b border-border/20 last:border-b-0 transition-colors"
                  whileHover={{ paddingLeft: 20 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="font-semibold text-text-primary">
                    {neighborhood.name}
                  </div>
                  <div className="text-sm text-text-secondary">
                    {neighborhood.city}, {neighborhood.state}
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}
        </motion.div>

        {/* Results Section */}
        {searchResults.length > 0 && !showSuggestions && (
          <motion.div className="space-y-6" variants={containerVariants}>
            <h2 className="text-2xl font-bold text-text-primary mb-6">
              Search Results for &quot;{query}&quot;
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map((neighborhood, index) => (
                <motion.div
                  key={neighborhood.id}
                  variants={itemVariants}
                  whileHover={{ y: -8 }}
                  custom={index}
                >
                  <button
                    onClick={() => handleSelect(neighborhood.id)}
                    className="w-full relative group h-full"
                  >
                    <div className="absolute -inset-0.5 bg-gradient-primary opacity-0 group-hover:opacity-100 rounded-lg blur transition duration-300 -z-10" />
                    <Card className="cursor-pointer p-6 h-full bg-primary border border-border/50 hover:border-border transition-all">
                      <div className="flex items-start justify-between mb-4">
                        <div className="text-left">
                          <h3 className="text-lg font-semibold text-text-primary">
                            {neighborhood.name}
                          </h3>
                          <p className="text-sm text-text-secondary flex items-center gap-1 mt-1">
                            <MapPin className="w-4 h-4" />
                            {neighborhood.city}, {neighborhood.state}
                          </p>
                        </div>
                        <motion.div
                          initial={{ x: 0 }}
                          whileHover={{ x: 4 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          <ChevronRight className="w-5 h-5 text-text-secondary" />
                        </motion.div>
                      </div>
                      <div className="pt-4 border-t border-white/10 dark:border-white/5">
                        <p className="text-xs text-text-tertiary">
                          {neighborhood.latitude.toFixed(4)}°N, {neighborhood.longitude.toFixed(4)}°W
                        </p>
                      </div>
                    </Card>
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* No results state */}
        {!isLoading && !error && searchResults.length === 0 && !showSuggestions && query === "" && (
          <motion.div
            className="text-center text-gray-600 dark:text-gray-400"
            variants={itemVariants}
          >
            <p>Start typing above to search for neighborhoods</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
