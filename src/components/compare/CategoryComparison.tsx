"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { SCORE_CATEGORIES } from "@/constants/profiles";
import { TrendingUp } from "lucide-react";

interface CategoryData {
  category: string;
  score1: number;
  score2: number;
}

interface CategoryComparisonProps {
  categories: CategoryData[];
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5 },
  },
};

function getWinner(score1: number, score2: number): 1 | 2 | 0 {
  if (score1 > score2) return 1;
  if (score2 > score1) return 2;
  return 0;
}

export function CategoryComparison({
  categories,
}: CategoryComparisonProps) {
  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 sm:space-y-8 px-2 sm:px-0"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex items-start gap-2 sm:gap-3"
      >
        <TrendingUp className="w-5 sm:w-6 h-5 sm:h-6 text-primary flex-shrink-0 mt-1" />
        <div className="min-w-0">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-text-primary">
            Category Breakdown
          </h2>
          <p className="text-sm sm:text-base text-text-secondary mt-1">
            Compare scores across all six factors
          </p>
        </div>
      </motion.div>

      {/* Categories */}
      <div className="space-y-4 sm:space-y-5">
        {categories.map((cat, idx) => {
          const categoryDef = SCORE_CATEGORIES.find((c) => c.id === cat.category);
          if (!categoryDef) return null;

          const winner = getWinner(cat.score1, cat.score2);
          const diff = Math.abs(cat.score1 - cat.score2);

          return (
            <motion.div key={cat.category} variants={itemVariants}>
              <div className="relative group">
                {/* Gradient border glow on winner */}
                {winner !== 0 && (
                  <div
                    className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-lg -z-10 ${
                      winner === 1
                        ? "bg-gradient-to-r from-primary via-primary to-primary-hover"
                        : "bg-gradient-to-r from-orange-500 via-orange-600 to-red-600"
                    }`}
                  />
                )}

                {/* Card */}
                <Card className="p-6 relative overflow-hidden bg-white/80 dark:bg-primary/15 border-border/50 backdrop-blur-sm hover:shadow-lg transition-all duration-300">
                  {/* Animated background */}
                  {winner !== 0 && (
                    <motion.div
                      className={`absolute inset-0 opacity-0 group-hover:opacity-5 bg-gradient-to-br ${
                        winner === 1
                          ? "from-primary to-primary-hover"
                          : "from-orange-500 to-red-600"
                      }`}
                      animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        repeatType: "reverse",
                        delay: idx * 0.1,
                      }}
                    />
                  )}

                  {/* Content */}
                  <div className="relative z-10 space-y-5">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{categoryDef.icon}</span>
                        <div>
                          <h3 className="font-semibold text-text-primary text-lg">
                            {categoryDef.label}
                          </h3>
                        </div>
                      </div>
                      {winner !== 0 && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.3 + idx * 0.05 }}
                          className={`text-xs font-bold px-3 py-1 rounded-full ${
                            winner === 1
                              ? "bg-primary/20 text-primary"
                              : "bg-orange-500/20 text-orange-600 dark:text-orange-400"
                          }`}
                        >
                          {winner === 1 ? "← " : "→ "}
                          {diff} pts
                        </motion.div>
                      )}
                    </div>

                    {/* Score bars side by side */}
                    <div className="space-y-4">
                      {/* Neighborhood 1 */}
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + idx * 0.05, duration: 0.4 }}
                        className="space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-text-secondary">
                            Neighborhood 1
                          </span>
                          <motion.span
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              delay: 0.4 + idx * 0.05,
                              duration: 0.3,
                            }}
                            className={`text-sm font-bold ${
                              winner === 1
                                ? "text-primary"
                                : "text-text-primary"
                            }`}
                          >
                            {cat.score1}
                          </motion.span>
                        </div>
                        <div className="relative h-3 rounded-full bg-gray-200 dark:bg-gray-700/50 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${cat.score1}%` }}
                            transition={{
                              delay: 0.5 + idx * 0.05,
                              duration: 0.8,
                              ease: "easeOut",
                            }}
                            className={`h-full bg-gradient-to-r from-primary to-primary-hover rounded-full shadow-lg`}
                          />
                        </div>
                      </motion.div>

                      {/* Neighborhood 2 */}
                      <motion.div
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + idx * 0.05, duration: 0.4 }}
                        className="space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-text-secondary">
                            Neighborhood 2
                          </span>
                          <motion.span
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              delay: 0.4 + idx * 0.05,
                              duration: 0.3,
                            }}
                            className={`text-sm font-bold ${
                              winner === 2
                                ? "text-orange-600 dark:text-orange-400"
                                : "text-text-primary"
                            }`}
                          >
                            {cat.score2}
                          </motion.span>
                        </div>
                        <div className="relative h-3 rounded-full bg-gray-200 dark:bg-gray-700/50 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${cat.score2}%` }}
                            transition={{
                              delay: 0.5 + idx * 0.05,
                              duration: 0.8,
                              ease: "easeOut",
                            }}
                            className={`h-full bg-gradient-to-r from-orange-500 to-orange-600 rounded-full shadow-lg`}
                          />
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </Card>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
