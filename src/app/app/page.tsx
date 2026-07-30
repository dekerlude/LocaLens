"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/lib/api";
import { SearchResponse, NeighborhoodBasic } from "@/types/api";
import { Search, MapPin, ChevronRight, Loader2 } from "lucide-react";
import { GoogleMapView } from "@/components/map/GoogleMapView";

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
    setShowMap(true);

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

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showMap, setShowMap] = useState(true);

  const handleSelect = (id: number) => {
    router.push(`/app/neighborhood/${id}`);
  };

  const handleMapSelect = (id: number) => {
    setSelectedId(id);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchResults.length > 0) {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-white to-gray-50 dark:from-primary/10 dark:via-gray-950 dark:to-gray-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 right-10 w-72 h-72 bg-gradient-primary rounded-full opacity-20 blur-3xl"
          animate={{
            y: [0, -30, 0],
            x: [0, 30, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-20 left-10 w-72 h-72 bg-primary/20 rounded-full opacity-10 blur-3xl"
          animate={{
            y: [0, 30, 0],
            x: [0, -30, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
        />
      </div>

      {/* Floating glowing elements */}
      <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-primary rounded-full opacity-60 hidden lg:block">
        <motion.div
          className="w-1 h-1 bg-primary rounded-full"
          animate={{
            boxShadow: [
              "0 0 10px rgba(0, 112, 243, 0.4)",
              "0 0 30px rgba(0, 112, 243, 0.8)",
              "0 0 10px rgba(0, 112, 243, 0.4)",
            ],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
        />
      </div>

      <motion.div
        className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="mb-12 text-center" variants={itemVariants}>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Find Your Neighborhood
          </h1>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Search and discover neighborhoods that match your lifestyle
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          className="relative max-w-2xl mx-auto mb-12"
          variants={itemVariants}
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search neighborhoods, cities, or addresses..."
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => query && setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            {isLoading && (
              <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary animate-spin" />
            )}
          </div>

          {/* Search Results Dropdown */}
          {showSuggestions && (
            <motion.div
              className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {error && (
                <div className="p-4 text-red-600 dark:text-red-400">
                  {error}
                </div>
              )}
              {isLoading && (
                <div className="p-4 text-center text-gray-600 dark:text-gray-400">
                  Searching...
                </div>
              )}
              {!isLoading && searchResults.length === 0 && query && (
                <div className="p-4 text-center text-gray-600 dark:text-gray-400">
                  No neighborhoods found for &quot;{query}&quot;
                </div>
              )}
              {searchResults.map((neighborhood) => (
                <motion.button
                  key={neighborhood.id}
                  onClick={() => handleSelect(neighborhood.id)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-b-0 transition-colors"
                  whileHover={{ paddingLeft: 20 }}
                >
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {neighborhood.name}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {neighborhood.city}, {neighborhood.state}
                  </div>
                </motion.button>
              ))}
              <button
                onClick={() => setShowSuggestions(false)}
                className="w-full text-center px-4 py-3 text-sm text-blue-600 dark:text-blue-400 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 rounded-b-lg transition-colors"
              >
                View all results on map
              </button>
            </motion.div>
          )}
        </motion.div>

        {/* Map + Results Section */}
        {searchResults.length > 0 && (
          <motion.div className="space-y-6" variants={containerVariants}>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Search Results for &quot;{query}&quot;
              </h2>
              <button
                onClick={() => setShowMap(!showMap)}
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                {showMap ? 'Hide Map' : 'Show Map'}
              </button>
            </div>

            {showMap && (
              <motion.div
                className="w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.3 }}
              >
                <GoogleMapView
                  results={searchResults}
                  selectedId={selectedId}
                  onSelect={handleMapSelect}
                  height="400px"
                />
              </motion.div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map((neighborhood, index) => (
                <motion.div
                  key={neighborhood.id}
                  variants={itemVariants}
                  whileHover={{ y: -8 }}
                  custom={index}
                >
                  <Card
                    onClick={() => handleSelect(neighborhood.id)}
                    onMouseEnter={() => setSelectedId(neighborhood.id)}
                    className={`cursor-pointer p-6 hover:shadow-lg transition-shadow h-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 ${
                      selectedId === neighborhood.id ? 'ring-2 ring-blue-500' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {neighborhood.name}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {neighborhood.city}, {neighborhood.state}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {neighborhood.latitude.toFixed(4)}, {neighborhood.longitude.toFixed(4)}
                      </p>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* No results / empty state */}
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
