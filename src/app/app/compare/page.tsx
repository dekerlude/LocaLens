"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ComparisonHeader } from "@/components/compare/ComparisonHeader";
import { ScoreComparison } from "@/components/compare/ScoreComparison";
import { CategoryComparison } from "@/components/compare/CategoryComparison";
import { NeighborhoodComparison } from "@/components/compare/NeighborhoodComparison";
import { ComparisonRecommendation } from "@/components/compare/ComparisonRecommendation";
import { ProfileSelector } from "@/components/dashboard/ProfileSelector";
import { PROFILE_DEFINITIONS } from "@/constants/profiles";
import { UserProfile } from "@/constants/profiles";
import { apiClient } from "@/lib/api";
import { SearchResponse, NeighborhoodBasic, NeighborhoodResponse } from "@/types/api";
import { Search, Loader2 } from "lucide-react";

interface NeighborhoodComparisonData {
  id: number | string;
  name: string;
  overall_score: number;
  population: number;
  area_sqmi: number;
  latitude: number;
  longitude: number;
  categoryScores: Record<string, number>;
}

const mapResponseToComparisonData = (res: NeighborhoodResponse): NeighborhoodComparisonData => {
  const categoryScores: Record<string, number> = {};
  res.metrics.forEach((metric) => {
    let mappedKey = "";
    if (metric.name.includes("Safety")) mappedKey = "SAFETY";
    else if (metric.name.includes("Transport") || metric.name.includes("Connectivity")) mappedKey = "CONNECTIVITY";
    else if (metric.name.includes("Healthcare")) mappedKey = "HEALTHCARE";
    else if (metric.name.includes("Schools") || metric.name.includes("Education")) mappedKey = "EDUCATION";
    else if (metric.name.includes("Environment")) mappedKey = "ENVIRONMENT";
    else if (metric.name.includes("Infrastructure") || metric.name.includes("Amenities")) mappedKey = "INFRASTRUCTURE";
    
    if (mappedKey) {
      categoryScores[mappedKey] = metric.score;
    }
  });

  return {
    id: res.id,
    name: res.name,
    overall_score: res.overall_score,
    population: res.population,
    area_sqmi: res.area_sqmi,
    latitude: res.latitude,
    longitude: res.longitude,
    categoryScores: {
      SAFETY: categoryScores.SAFETY || 50,
      CONNECTIVITY: categoryScores.CONNECTIVITY || 50,
      HEALTHCARE: categoryScores.HEALTHCARE || 50,
      EDUCATION: categoryScores.EDUCATION || 50,
      ENVIRONMENT: categoryScores.ENVIRONMENT || 50,
      INFRASTRUCTURE: categoryScores.INFRASTRUCTURE || 50,
    }
  };
};

const deriveStatsFromData = (data: NeighborhoodComparisonData) => {
  return {
    population: data.population,
    walkScore: Math.round(data.categoryScores.CONNECTIVITY * 1.1),
    priceIndex: Math.round(100 - data.categoryScores.INFRASTRUCTURE * 0.8),
    transit: data.categoryScores.CONNECTIVITY > 80 ? "Excellent" : data.categoryScores.CONNECTIVITY > 60 ? "Good" : "Fair",
    housing: data.categoryScores.INFRASTRUCTURE > 80 ? "High-Rise Apartments" : "Mixed-Use Residential",
    vibe: data.categoryScores.SAFETY > 80 ? "Safe & Historic" : "Vibrant & Active",
  };
};

export default function ComparePage() {
  const router = useRouter();
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);

  const [searchQuery1, setSearchQuery1] = useState("");
  const [searchQuery2, setSearchQuery2] = useState("");
  const [suggestions1, setSuggestions1] = useState<NeighborhoodBasic[]>([]);
  const [suggestions2, setSuggestions2] = useState<NeighborhoodBasic[]>([]);
  const [showDropdown1, setShowDropdown1] = useState(false);
  const [showDropdown2, setShowDropdown2] = useState(false);
  const [n1Data, setN1Data] = useState<NeighborhoodComparisonData | null>(null);
  const [n2Data, setN2Data] = useState<NeighborhoodComparisonData | null>(null);
  const [loading1, setLoading1] = useState(false);
  const [loading2, setLoading2] = useState(false);

  useEffect(() => {
    const loadDefaults = async () => {
      try {
        setLoading1(true);
        setLoading2(true);
        const res1 = await apiClient.get<NeighborhoodResponse>("/api/maps/neighborhood/1");
        const res2 = await apiClient.get<NeighborhoodResponse>("/api/maps/neighborhood/2");
        
        const data1 = mapResponseToComparisonData(res1.data);
        const data2 = mapResponseToComparisonData(res2.data);
        
        setN1Data(data1);
        setN2Data(data2);
        setSearchQuery1(data1.name);
        setSearchQuery2(data2.name);
      } catch (err) {
        console.error("Failed to load default comparison neighborhoods:", err);
      } finally {
        setLoading1(false);
        setLoading2(false);
      }
    };
    loadDefaults();
  }, []);

  const handleSearch = async (q: string, field: 1 | 2) => {
    if (field === 1) {
      setSearchQuery1(q);
      if (!q.trim()) {
        setSuggestions1([]);
        return;
      }
      try {
        const response = await apiClient.get<SearchResponse>("/api/maps/search", {
          params: { q, city: "Chandigarh", live: false },
        });
        setSuggestions1(response.data.results);
      } catch (err) {
        console.error("Search 1 failed:", err);
      }
    } else {
      setSearchQuery2(q);
      if (!q.trim()) {
        setSuggestions2([]);
        return;
      }
      try {
        const response = await apiClient.get<SearchResponse>("/api/maps/search", {
          params: { q, city: "Chandigarh", live: false },
        });
        setSuggestions2(response.data.results);
      } catch (err) {
        console.error("Search 2 failed:", err);
      }
    }
  };

  const selectNeighborhood = async (item: NeighborhoodBasic, field: 1 | 2) => {
    if (field === 1) {
      setSearchQuery1(item.name);
      setShowDropdown1(false);
      setLoading1(true);
      try {
        const res = await apiClient.get<NeighborhoodResponse>(`/api/maps/neighborhood/${item.id}`);
        setN1Data(mapResponseToComparisonData(res.data));
      } catch (err) {
        console.error("Fetch neighborhood 1 failed:", err);
      } finally {
        setLoading1(false);
      }
    } else {
      setSearchQuery2(item.name);
      setShowDropdown2(false);
      setLoading2(true);
      try {
        const res = await apiClient.get<NeighborhoodResponse>(`/api/maps/neighborhood/${item.id}`);
        setN2Data(mapResponseToComparisonData(res.data));
      } catch (err) {
        console.error("Fetch neighborhood 2 failed:", err);
      } finally {
        setLoading2(false);
      }
    }
  };

  const calculatePersonalizedScore = (data: NeighborhoodComparisonData, profile: UserProfile | null) => {
    if (!profile) return data.overall_score;
    const weights = PROFILE_DEFINITIONS[profile].weights;
    let score = 0;
    Object.entries(weights).forEach(([cat, weight]) => {
      score += (data.categoryScores[cat] || 50) * weight;
    });
    return Math.round(score);
  };

  const profile1Score = n1Data ? calculatePersonalizedScore(n1Data, selectedProfile) : 0;
  const profile2Score = n2Data ? calculatePersonalizedScore(n2Data, selectedProfile) : 0;
  const winner = profile1Score > profile2Score ? 1 : profile2Score > profile1Score ? 2 : 0;

  const categoryComparison = n1Data && n2Data ? [
    { category: "SAFETY", score1: n1Data.categoryScores.SAFETY, score2: n2Data.categoryScores.SAFETY },
    { category: "CONNECTIVITY", score1: n1Data.categoryScores.CONNECTIVITY, score2: n2Data.categoryScores.CONNECTIVITY },
    { category: "HEALTHCARE", score1: n1Data.categoryScores.HEALTHCARE, score2: n2Data.categoryScores.HEALTHCARE },
    { category: "EDUCATION", score1: n1Data.categoryScores.EDUCATION, score2: n2Data.categoryScores.EDUCATION },
    { category: "ENVIRONMENT", score1: n1Data.categoryScores.ENVIRONMENT, score2: n2Data.categoryScores.ENVIRONMENT },
    { category: "INFRASTRUCTURE", score1: n1Data.categoryScores.INFRASTRUCTURE, score2: n2Data.categoryScores.INFRASTRUCTURE },
  ] : [];

  const stats1 = n1Data ? deriveStatsFromData(n1Data) : null;
  const stats2 = n2Data ? deriveStatsFromData(n2Data) : null;

  const recommendationText = selectedProfile && n1Data && n2Data
    ? `${winner === 1 ? n1Data.name : n2Data.name} stands out as the superior choice for ${selectedProfile}s. Based on comprehensive analysis of 6 key factors, this neighborhood aligns better with your lifestyle priorities and values.`
    : "Select a profile blueprint to view personalized recommendations.";

  const betterForItems = selectedProfile === "FAMILY" 
    ? [
        { text: "Families seeking excellent schools and safety" },
        { text: "Those prioritizing high healthcare infrastructure" }
      ]
    : selectedProfile === "STUDENT"
    ? [
        { text: "Students seeking excellent public transit connectivity" },
        { text: "Those prioritizing access to dynamic municipal areas" }
      ]
    : [
        { text: "Professionals seeking short work commutes" },
        { text: "Those prioritizing excellent neighborhood infrastructure" }
      ];

  const considerIfItems = selectedProfile === "FAMILY"
    ? [
        { text: "You prioritize nightlife and entertainment over quiet evenings" }
      ]
    : selectedProfile === "STUDENT"
    ? [
        { text: "You require extremely low housing prices and high infrastructure ratings" }
      ]
    : [
        { text: "You are looking for low-vibe historic quiet residential zones" }
      ];

  const handleShare = async () => {
    if (!n1Data || !n2Data) return;
    const text = `Check out this comparison: ${n1Data.name} vs ${n2Data.name}`;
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
    if (!n1Data || !n2Data) return;
    const csv = [
      ["Neighborhood", n1Data.name, n2Data.name],
      ["Overall Score", profile1Score, profile2Score],
      ["Safety", n1Data.categoryScores.SAFETY, n2Data.categoryScores.SAFETY],
      ["Connectivity", n1Data.categoryScores.CONNECTIVITY, n2Data.categoryScores.CONNECTIVITY],
      ["Healthcare", n1Data.categoryScores.HEALTHCARE, n2Data.categoryScores.HEALTHCARE],
      ["Education", n1Data.categoryScores.EDUCATION, n2Data.categoryScores.EDUCATION],
      ["Environment", n1Data.categoryScores.ENVIRONMENT, n2Data.categoryScores.ENVIRONMENT],
      ["Infrastructure", n1Data.categoryScores.INFRASTRUCTURE, n2Data.categoryScores.INFRASTRUCTURE],
    ]
      .map((row) => row.join(","))
      .join("\n");

    const element = document.createElement("a");
    element.setAttribute("href", `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`);
    element.setAttribute("download", `comparison-${n1Data.name.toLowerCase()}-vs-${n2Data.name.toLowerCase()}.csv`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-bg-primary relative overflow-hidden">
      {/* Header */}
      <ComparisonHeader
        neighborhood1={n1Data ? n1Data.name : "Select Area 1"}
        neighborhood2={n2Data ? n2Data.name : "Select Area 2"}
        onBack={() => router.push("/app")}
        onShare={handleShare}
        onExport={handleExport}
      />

      {/* Dual Autocomplete Search Dropdowns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 md:grid-cols-2 gap-8 relative z-20">
        {/* Selector 1 */}
        <div className="relative">
          <label className="text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-[#01472e]/60 mb-3 block">
            Select First Area
          </label>
          <div className="relative group bg-secondary border border-[#01472e]/10 rounded-full focus-within:border-[#01472e] focus-within:ring-2 focus-within:ring-[#01472e]/10">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-[#01472e]/40 pointer-events-none" />
            <input
              type="text"
              placeholder="Search first neighborhood..."
              value={searchQuery1}
              onChange={(e) => handleSearch(e.target.value, 1)}
              onFocus={() => setShowDropdown1(true)}
              className="w-full pl-14 pr-12 py-4 rounded-full bg-transparent text-sm text-[#01472e] placeholder:text-[#01472e]/30 focus:outline-none font-sans"
            />
            {loading1 && (
              <Loader2 className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-[#01472e] animate-spin" />
            )}
          </div>
          <AnimatePresence>
            {showDropdown1 && suggestions1.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-bg-primary border border-[#01472e]/15 rounded-3xl shadow-xl z-50 max-h-[220px] overflow-y-auto"
              >
                {suggestions1.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => selectNeighborhood(item, 1)}
                    className="w-full text-left px-6 py-4 hover:bg-secondary border-b border-[#01472e]/5 last:border-b-0 text-sm font-sans font-medium text-[#01472e] transition-colors"
                  >
                    {item.name} <span className="text-xs text-[#01472e]/50 font-sans">({item.city}, {item.state})</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Selector 2 */}
        <div className="relative">
          <label className="text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-[#01472e]/60 mb-3 block">
            Select Second Area
          </label>
          <div className="relative group bg-secondary border border-[#01472e]/10 rounded-full focus-within:border-[#01472e] focus-within:ring-2 focus-within:ring-[#01472e]/10">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-[#01472e]/40 pointer-events-none" />
            <input
              type="text"
              placeholder="Search second neighborhood..."
              value={searchQuery2}
              onChange={(e) => handleSearch(e.target.value, 2)}
              onFocus={() => setShowDropdown2(true)}
              className="w-full pl-14 pr-12 py-4 rounded-full bg-transparent text-sm text-[#01472e] placeholder:text-[#01472e]/30 focus:outline-none font-sans"
            />
            {loading2 && (
              <Loader2 className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-[#01472e] animate-spin" />
            )}
          </div>
          <AnimatePresence>
            {showDropdown2 && suggestions2.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-bg-primary border border-[#01472e]/15 rounded-3xl shadow-xl z-50 max-h-[220px] overflow-y-auto"
              >
                {suggestions2.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => selectNeighborhood(item, 2)}
                    className="w-full text-left px-6 py-4 hover:bg-secondary border-b border-[#01472e]/5 last:border-b-0 text-sm font-sans font-medium text-[#01472e] transition-colors"
                  >
                    {item.name} <span className="text-xs text-[#01472e]/50 font-sans">({item.city}, {item.state})</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {n1Data && n2Data && stats1 && stats2 ? (
          <motion.main
            key="comparison-results"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-20"
          >
            {/* Score comparison metrics dials */}
            <ScoreComparison
              name1={n1Data.name}
              score1={profile1Score}
              name2={n2Data.name}
              score2={profile2Score}
            />

            {/* Profile Selector personalization */}
            <motion.section
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-[#01472e]">
                  Personalize comparison
                </h2>
                <p className="text-xs text-[#01472e]/60 mt-1">
                  Select your profile blueprint to recalculate overall compatibility scores
                </p>
              </div>

              <ProfileSelector
                selectedProfile={selectedProfile}
                onSelect={setSelectedProfile}
              />
            </motion.section>

            {/* Category Scores breakdown bar meters */}
            <CategoryComparison categories={categoryComparison} />

            {/* General Neighborhood Characteristics comparison */}
            <NeighborhoodComparison
              name1={n1Data.name}
              stats1={stats1}
              name2={n2Data.name}
              stats2={stats2}
            />

            {/* Recommendation logic */}
            {selectedProfile && winner !== 0 && (
              <ComparisonRecommendation
                neighborhood1={n1Data.name}
                neighborhood2={n2Data.name}
                winner={winner as 1 | 2}
                recommendation={recommendationText}
                betterFor={betterForItems}
                considerIf={considerIfItems}
                profile={selectedProfile}
              />
            )}
          </motion.main>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-[#01472e]/60 font-sans gap-3">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span className="text-xs font-bold uppercase tracking-widest">Loading spatial comparisons...</span>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
