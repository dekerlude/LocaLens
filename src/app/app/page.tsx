"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/lib/api";
import { SearchResponse, NeighborhoodBasic } from "@/types/api";
import { Search, MapPin, ChevronRight, Loader2, Compass } from "lucide-react";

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

      <div className="relative z-10 max-w-5xl mx-auto px-6 sm:px-8">
        
        {/* Header */}
        <div className="mb-16 text-center max-w-4xl mx-auto">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#01472e] mb-4 block">
            Spatial Discovery
          </span>
          <h1 className="text-5xl sm:text-7xl md:text-8xl font-display uppercase tracking-tight leading-none text-[#01472e] mb-6">
            Search your<br />neighborhood
          </h1>
          <p className="text-[#01472e]/80 text-base sm:text-lg max-w-xl mx-auto font-sans leading-relaxed">
            Input any neighborhood or municipality to retrieve architectural metrics, safety indexes, and customized life scores.
          </p>
        </div>

        {/* Search Bar Section */}
        <div className="relative max-w-2xl mx-auto mb-20">
          <div className="relative group shadow-md hover:shadow-lg transition-all duration-500 rounded-full bg-secondary border border-[#01472e]/10 focus-within:border-[#01472e] focus-within:ring-2 focus-within:ring-[#01472e]/10">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-[#01472e]/50 pointer-events-none" />
            <input
              type="text"
              placeholder="Search neighborhoods, cities..."
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => query && setShowSuggestions(true)}
              className="w-full pl-16 pr-16 py-5 rounded-full bg-transparent text-lg sm:text-xl text-[#01472e] placeholder:text-[#01472e]/40 focus:outline-none transition-all duration-400 font-sans"
            />
            {isLoading && (
              <Loader2 className="absolute right-6 top-1/2 -translate-y-1/2 w-6 h-6 text-[#01472e] animate-spin" />
            )}
          </div>

          {/* Search Suggestions Dropdown */}
          {showSuggestions && (
            <motion.div
              className="absolute top-full left-0 right-0 mt-4 bg-bg-primary border border-[#01472e]/15 rounded-[2.5rem] shadow-xl z-50 max-h-[380px] overflow-hidden overflow-y-auto"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {error && (
                <div className="p-6 text-danger text-sm font-sans font-medium">
                  {error}
                </div>
              )}
              {isLoading && (
                <div className="p-8 text-center text-[#01472e]/60 text-sm font-sans flex items-center justify-center gap-3">
                  <Loader2 className="w-4 h-4 animate-spin text-[#01472e]" /> Mapping spatial data...
                </div>
              )}
              {!isLoading && searchResults.length === 0 && query && (
                <div className="p-8 text-center text-[#01472e]/60 text-sm font-sans font-medium">
                  No spatial blueprints found for &quot;{query}&quot;
                </div>
              )}
              {searchResults.map((neighborhood) => (
                <button
                  key={neighborhood.id}
                  onClick={() => handleSelect(neighborhood.id)}
                  className="w-full text-left px-8 py-5 hover:bg-secondary border-b border-[#01472e]/5 last:border-b-0 transition-colors flex items-center justify-between group"
                >
                  <div>
                    <div className="font-bold text-[#01472e] text-base font-sans">
                      {neighborhood.name}
                    </div>
                    <div className="text-xs text-[#01472e]/60 mt-1 font-sans font-medium">
                      {neighborhood.city}, {neighborhood.state}
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#01472e] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </button>
              ))}
            </motion.div>
          )}
        </div>

        {/* Results Grid when suggestions closed */}
        {searchResults.length > 0 && !showSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <div className="border-b border-[#01472e]/10 pb-4 mb-8">
              <h2 className="text-xl font-display uppercase tracking-wider text-[#01472e]">
                Search Blueprints
              </h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {searchResults.map((neighborhood) => (
                <button
                  key={neighborhood.id}
                  onClick={() => handleSelect(neighborhood.id)}
                  className="w-full text-left outline-none block group"
                >
                  <Card className="h-full p-8 flex flex-col justify-between border-[#01472e]/10 hover:border-[#01472e]/30 bg-[#fefae0] rounded-[2.5rem] shadow-sm hover:shadow-lg transition-all duration-500 ease-premium">
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <div className="w-10 h-10 rounded-full bg-[#01472e]/5 flex items-center justify-center text-[#01472e]">
                          <Compass className="w-4 h-4" />
                        </div>
                        <div className="p-2 rounded-full bg-secondary group-hover:bg-[#01472e]/5 transition-colors">
                          <ChevronRight className="w-4 h-4 text-[#01472e]" />
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-[#01472e] leading-snug font-sans group-hover:text-[#a3b18a] transition-colors">
                        {neighborhood.name}
                      </h3>
                      <p className="text-xs text-[#01472e]/60 flex items-center gap-1 mt-2 font-sans font-medium">
                        <MapPin className="w-3.5 h-3.5" />
                        {neighborhood.city}, {neighborhood.state}
                      </p>
                    </div>
                    <div className="pt-6 mt-6 border-t border-[#01472e]/5">
                      <p className="text-[10px] text-[#01472e]/45 font-mono">
                        LAT {neighborhood.latitude.toFixed(4)}N / LON {neighborhood.longitude.toFixed(4)}W
                      </p>
                    </div>
                  </Card>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
