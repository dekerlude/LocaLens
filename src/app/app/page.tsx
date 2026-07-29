"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_NEIGHBORHOODS } from "@/constants/demo-data";
import { Search, TrendingUp, MapPin, ChevronRight } from "lucide-react";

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

const cardVariants = {
  idle: { y: 0 },
  hover: { y: -8, transition: { duration: 0.3 } },
};

export default function AppHome() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredNeighborhoods = DEMO_NEIGHBORHOODS.filter(
    (n) =>
      n.name.toLowerCase().includes(query.toLowerCase()) ||
      n.location.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (id: string) => {
    router.push(`/app/neighborhood/${id}`);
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
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative max-w-4xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-12 sm:py-20 md:py-32 text-center z-10"
      >
        {/* Premium headline with gradient */}
        <motion.div
          variants={itemVariants}
          className="mb-6 sm:mb-8 flex items-center justify-center gap-3"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-block px-3 py-2 rounded-full bg-primary/10 border border-primary/20 text-xs sm:text-sm font-medium text-primary"
          >
            ✨ AI-Powered Discovery
          </motion.span>
        </motion.div>

        <motion.h1
          variants={itemVariants}
          className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 sm:mb-6 leading-tight"
        >
          <span className="text-text-primary">Discover Your</span>
          <br />
          <span className="bg-gradient-to-r from-primary via-primary to-primary-hover bg-clip-text text-transparent">
            Ideal Neighborhood
          </span>
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="text-sm sm:text-base md:text-lg lg:text-xl text-text-secondary mb-8 sm:mb-12 max-w-2xl mx-auto leading-relaxed px-2"
        >
          Get personalized insights tailored to your lifestyle. Find neighborhoods that truly match your priorities in under 2 minutes.
        </motion.p>

        {/* Interactive search section with premium styling */}
        <motion.div variants={itemVariants} className="mb-12 sm:mb-16">
          <div className="relative max-w-lg mx-auto group px-2 sm:px-0">
            {/* Glow effect behind search */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary-hover/20 rounded-xl blur-xl opacity-0 group-focus-within:opacity-100"
              transition={{ duration: 0.3 }}
            />

            {/* Search input */}
            <div className="relative">
              <label htmlFor="neighborhood-search" className="sr-only">
                Search neighborhoods
              </label>
              <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 sm:w-5 h-4 sm:h-5 text-text-tertiary pointer-events-none group-focus-within:text-primary transition-colors" aria-hidden="true" />
              <motion.input
                id="neighborhood-search"
                type="text"
                placeholder="Brooklyn Heights, Mission..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(e.target.value.length > 0);
                }}
                onFocus={() => setShowSuggestions(query.length > 0)}
                aria-label="Search for neighborhoods"
                aria-describedby="search-instructions"
                aria-autocomplete="list"
                aria-expanded={showSuggestions}
                className="w-full pl-10 sm:pl-12 pr-4 sm:pr-5 py-3 sm:py-4 text-sm sm:text-base rounded-xl border border-border bg-white dark:bg-primary shadow-sm hover:shadow-md focus:shadow-lg focus:border-primary focus:ring-2 focus:ring-primary/20 text-text-primary placeholder-text-tertiary transition-all duration-base outline-none dark:border-border dark:bg-primary dark:text-text-primary"
                whileFocus={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              />
              <div id="search-instructions" className="sr-only">
                Type to search neighborhoods. Use arrow keys to navigate results and Enter to select.
              </div>

              {/* Search suggestions dropdown */}
              {showSuggestions && filteredNeighborhoods.length > 0 && (
                <motion.ul
                  initial={{ opacity: 0, y: -12, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full left-0 right-0 mt-2 sm:mt-3 bg-white dark:bg-primary border border-border dark:border-border rounded-xl shadow-lg z-10 overflow-hidden backdrop-blur-sm max-h-64 sm:max-h-none overflow-y-auto sm:overflow-y-visible"
                  role="listbox"
                  aria-label="Neighborhood suggestions"
                >
                  {filteredNeighborhoods.map((neighborhood, idx) => (
                    <motion.li
                      key={neighborhood.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="border-b border-border dark:border-border last:border-b-0"
                      role="option"
                    >
                      <button
                        onClick={() => handleSelect(neighborhood.id)}
                        className="w-full text-left px-4 sm:px-5 py-3 sm:py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-inset group"
                        aria-label={`${neighborhood.name}, ${neighborhood.location}, ${neighborhood.state}`}
                      >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-text-primary text-sm sm:text-base truncate">
                            {neighborhood.name}
                          </div>
                          <div className="text-xs sm:text-sm text-text-secondary truncate">
                            {neighborhood.location}, {neighborhood.state}
                          </div>
                        </div>
                        <motion.div
                          className="text-text-tertiary group-hover:text-primary flex-shrink-0"
                          whileHover={{ x: 4 }}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </motion.div>
                      </div>
                      </button>
                    </motion.li>
                  ))}
                </motion.ul>
              )}
            </div>

            {/* AI Score preview - floating element */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="mt-6 flex items-center justify-center gap-2 text-sm text-text-secondary"
            >
              <TrendingUp className="w-4 h-4 text-primary" />
              <span>Average neighborhood score: <span className="font-semibold text-primary">84/100</span></span>
            </motion.div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants}>
          <div className="mb-8 sm:mb-12 px-2 sm:px-0">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2 sm:mb-3">
              Popular Neighborhoods
            </h2>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
              Explore top-rated neighborhoods by profile
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 px-2 sm:px-0"
          >
            {DEMO_NEIGHBORHOODS.map((neighborhood) => (
              <motion.div
                key={neighborhood.id}
                variants={itemVariants}
                className="text-left"
                whileHover="hover"
                initial="idle"
                animate="idle"
              >
                <motion.div variants={cardVariants} className="h-full">
                  <Card className="p-6 h-full hover:shadow-2xl transition-shadow border border-gray-200 dark:border-gray-800">
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-gray-900 dark:text-white leading-tight mb-1">
                          {neighborhood.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {neighborhood.location}, {neighborhood.state}
                        </p>
                      </div>
                      <motion.div
                        className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 ml-3"
                        whileHover={{ scale: 1.1, rotate: 10 }}
                      >
                        <MapPin className="w-5 h-5 text-primary" />
                      </motion.div>
                    </div>

                    <div className="space-y-4 mb-6 py-4 border-t border-b border-gray-100 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          Overall Score
                        </span>
                        <motion.span
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.2 }}
                          className="text-3xl font-bold text-primary"
                        >
                          {neighborhood.baseScore}
                        </motion.span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          Population
                        </span>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {(neighborhood.population / 1000).toFixed(1)}K
                        </span>
                      </div>
                    </div>

                    <Button
                      className="w-full group cursor-pointer"
                      size="sm"
                      onClick={() => handleSelect(neighborhood.id)}
                    >
                      <span>View Score</span>
                      <motion.span
                        className="ml-2"
                        animate={{ x: [0, 4, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </motion.span>
                    </Button>
                  </Card>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto mb-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-200 dark:border-blue-900/50 p-6 sm:p-8 group hover:shadow-lg transition-shadow duration-300">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-100/0 to-blue-200/50 dark:from-blue-800/0 dark:to-blue-700/50 opacity-0 group-hover:opacity-30 transition-opacity duration-300" />

          <div className="relative flex gap-4 sm:gap-5">
            <motion.div
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0"
            >
              <TrendingUp className="w-5 h-5 text-primary" />
            </motion.div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2 text-base sm:text-lg">
                💡 Pro Tip
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                Try selecting different profiles <span className="font-medium">(Family, Student, Professional)</span> to see how the score adapts based on your priorities. Each profile weights the 6 factors differently.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
