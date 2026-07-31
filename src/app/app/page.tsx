"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/lib/api";
import { SearchResponse, NeighborhoodBasic } from "@/types/api";
import { Search, MapPin, ChevronRight, Loader2, Compass } from "lucide-react";
import { GoogleMapProvider } from "@/components/maps/GoogleMapProvider";
import { GoogleMap } from "@/components/maps/GoogleMap";
import { MapError } from "@/components/maps/MapError";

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
        params: { q: searchQuery, city: "Chandigarh", live: false },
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

  const handleSelect = (id: number | string) => {
    router.push(`/app/neighborhood/${id}`);
  };

  return (
    <GoogleMapProvider>
      <div className="min-h-screen bg-bg-primary relative overflow-hidden pt-24 pb-20">
        {/* Decorative Cartographic Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 opacity-20">
          <svg className="absolute top-[20%] right-[-10%] w-[700px] h-[700px] text-[#01472e]/5" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="0.2" />
            <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="0.1" strokeDasharray="1 1" />
            <circle cx="50" cy="50" r="20" fill="none" stroke="currentColor" strokeWidth="0.1" />
            <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" strokeWidth="0.1" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeWidth="0.1" />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8">
          
          {/* Header */}
          <div className="mb-12 max-w-4xl">
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#01472e] mb-4 block">
              Spatial Discovery
            </span>
            <h1 className="text-5xl sm:text-7xl font-display uppercase tracking-tight leading-none text-[#01472e] mb-4">
              Search your neighborhood
            </h1>
            <p className="text-[#01472e]/80 text-base max-w-xl font-sans leading-relaxed">
              Input any neighborhood or municipality to retrieve architectural metrics, safety indexes, and customized life scores.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Column: Search & Results */}
            <div className="lg:col-span-5 flex flex-col gap-8">
              {/* Search Bar */}
              <div className="relative">
                <div className="relative group shadow-md hover:shadow-lg transition-all duration-500 rounded-[2rem] bg-secondary border border-[#01472e]/10 focus-within:border-[#01472e] focus-within:ring-2 focus-within:ring-[#01472e]/10">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#01472e]/50 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search neighborhoods, cities..."
                    value={query}
                    onChange={(e) => handleSearch(e.target.value)}
                    onFocus={() => query && setShowSuggestions(true)}
                    className="w-full pl-14 pr-14 py-4 rounded-[2rem] bg-transparent text-lg text-[#01472e] placeholder:text-[#01472e]/40 focus:outline-none transition-all duration-400 font-sans"
                  />
                  {isLoading && (
                    <Loader2 className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#01472e] animate-spin" />
                  )}
                </div>

                {/* Search Suggestions Dropdown */}
                <AnimatePresence>
                  {showSuggestions && (
                    <motion.div
                      className="absolute top-full left-0 right-0 mt-3 bg-bg-primary border border-[#01472e]/15 rounded-[2rem] shadow-xl z-50 max-h-[380px] overflow-hidden overflow-y-auto"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.3 }}
                    >
                      {error && (
                        <div className="p-5 text-red-600 text-sm font-sans font-medium">
                          {error}
                        </div>
                      )}
                      {isLoading && (
                        <div className="p-6 text-center text-[#01472e]/60 text-sm font-sans flex items-center justify-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-[#01472e]" /> Mapping spatial data...
                        </div>
                      )}
                      {!isLoading && searchResults.length === 0 && query && (
                        <div className="p-6 text-center text-[#01472e]/60 text-sm font-sans font-medium">
                          No spatial blueprints found for &quot;{query}&quot;
                        </div>
                      )}
                      {searchResults.map((neighborhood) => (
                        <button
                          key={neighborhood.id}
                          onClick={() => {
                            setShowSuggestions(false);
                            // We keep the results active so the map updates
                          }}
                          className="w-full text-left px-6 py-4 hover:bg-secondary border-b border-[#01472e]/5 last:border-b-0 transition-colors flex items-center justify-between group"
                        >
                          <div>
                            <div className="font-bold text-[#01472e] text-sm font-sans">
                              {neighborhood.name}
                            </div>
                            <div className="text-xs text-[#01472e]/60 mt-0.5 font-sans font-medium">
                              {neighborhood.city}, {neighborhood.state}
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#01472e] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Results List */}
              {searchResults.length > 0 && !showSuggestions && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-[#01472e]/70">
                      Found {searchResults.length} {searchResults.length === 1 ? 'Blueprint' : 'Blueprints'}
                    </h2>
                  </div>
                  {searchResults.map((neighborhood) => (
                    <button
                      key={neighborhood.id}
                      onClick={() => handleSelect(neighborhood.id)}
                      className="w-full text-left outline-none block group"
                    >
                      <Card className="p-5 flex flex-col justify-between border-[#01472e]/10 hover:border-[#01472e]/30 bg-[#fefae0] rounded-[1.5rem] shadow-sm hover:shadow-md transition-all duration-300 ease-premium">
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <div className="w-8 h-8 rounded-full bg-[#01472e]/5 flex items-center justify-center text-[#01472e]">
                              <Compass className="w-3.5 h-3.5" />
                            </div>
                            <div className="p-1.5 rounded-full bg-secondary group-hover:bg-[#01472e]/5 transition-colors">
                              <ChevronRight className="w-4 h-4 text-[#01472e]" />
                            </div>
                          </div>
                          <h3 className="text-base font-bold text-[#01472e] leading-snug font-sans group-hover:text-[#a3b18a] transition-colors">
                            {neighborhood.name}
                          </h3>
                          <p className="text-xs text-[#01472e]/60 flex items-center gap-1 mt-1 font-sans font-medium">
                            <MapPin className="w-3 h-3" />
                            {neighborhood.city}, {neighborhood.state}
                          </p>
                        </div>
                      </Card>
                    </button>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Right Column: Google Map */}
            <div className="lg:col-span-7 relative min-h-[400px] lg:min-h-[600px]">
              {!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY && searchResults.length > 0 ? (
                 <MapError error="Missing Google Maps API Key in .env.local" />
              ) : (
                <GoogleMap locations={searchResults} />
              )}
            </div>

          </div>
        </div>
      </div>
    </GoogleMapProvider>
  );
}
