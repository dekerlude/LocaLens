"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Zap, TrendingUp, Map, Home, Lightbulb, Award } from "lucide-react";

interface NeighborhoodStats {
  population: number;
  walkScore: number;
  priceIndex: number;
  transit: string;
  housing: string;
  vibe: string;
}

interface NeighborhoodComparisonProps {
  name1: string;
  stats1: NeighborhoodStats;
  name2: string;
  stats2: NeighborhoodStats;
}

const stats = [
  {
    key: "population" as const,
    label: "Population",
    icon: Users,
    format: (v: number) => `${(v / 1000).toFixed(1)}K`,
    color: "from-blue-500 to-blue-600",
  },
  {
    key: "walkScore" as const,
    label: "Walkability",
    icon: Zap,
    format: (v: number) => `${v}/100`,
    color: "from-green-500 to-green-600",
  },
  {
    key: "priceIndex" as const,
    label: "Price Index",
    icon: TrendingUp,
    format: (v: number) => `${v}`,
    color: "from-orange-500 to-orange-600",
  },
];

const stats2 = [
  {
    key: "transit" as const,
    label: "Transit Access",
    icon: Map,
    color: "from-purple-500 to-purple-600",
  },
  {
    key: "housing" as const,
    label: "Housing Type",
    icon: Home,
    color: "from-pink-500 to-pink-600",
  },
  {
    key: "vibe" as const,
    label: "Neighborhood Vibe",
    icon: Lightbulb,
    color: "from-yellow-500 to-yellow-600",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

function getWinner(val1: number, val2: number): 1 | 2 | 0 {
  if (val1 > val2) return 1;
  if (val2 > val1) return 2;
  return 0;
}

export function NeighborhoodComparison({
  name1,
  stats1,
  name2,
  stats2: stats2Data,
}: NeighborhoodComparisonProps) {
  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-10 sm:space-y-12 px-2 sm:px-0"
    >
      {/* Numeric Stats */}
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-start gap-2 sm:gap-3"
        >
          <Award className="w-5 sm:w-6 h-5 sm:h-6 text-primary flex-shrink-0 mt-1" />
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-text-primary">
            Key Metrics
          </h2>
        </motion.div>

        <div className="space-y-4 sm:space-y-5">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            const val1 = stats1[stat.key];
            const val2 = stats2Data[stat.key];
            const winner = getWinner(val1, val2);

            return (
              <motion.div key={stat.key} variants={itemVariants}>
                <div className="relative group">
                  {/* Gradient border glow on winner */}
                  {winner !== 0 && (
                    <div
                      className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-lg -z-10 bg-gradient-to-r ${
                        winner === 1
                          ? "from-primary via-primary to-primary-hover"
                          : "from-orange-500 via-orange-600 to-red-600"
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
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-6">
                        <motion.div
                          className={`w-12 h-12 rounded-lg bg-gradient-to-br ${stat.color} p-2 flex items-center justify-center`}
                          whileHover={{ scale: 1.1 }}
                        >
                          <Icon className="w-6 h-6 text-white" />
                        </motion.div>
                        <h3 className="font-semibold text-lg text-text-primary">
                          {stat.label}
                        </h3>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.2 + idx * 0.05, duration: 0.4 }}
                          className={`p-4 rounded-lg transition-all ${
                            winner === 1
                              ? "bg-primary/20 border border-primary/50 ring-1 ring-primary/30"
                              : "bg-gray-100/50 dark:bg-gray-800/30 border border-border/50"
                          }`}
                        >
                          <p className="text-xs font-semibold text-text-secondary mb-2">
                            {name1}
                          </p>
                          <p
                            className={`text-2xl font-bold transition-colors ${
                              winner === 1
                                ? "text-primary"
                                : "text-text-primary"
                            }`}
                          >
                            {stat.format(val1)}
                          </p>
                        </motion.div>

                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.2 + idx * 0.05, duration: 0.4 }}
                          className={`p-4 rounded-lg transition-all ${
                            winner === 2
                              ? "bg-orange-500/20 border border-orange-500/50 ring-1 ring-orange-500/30"
                              : "bg-gray-100/50 dark:bg-gray-800/30 border border-border/50"
                          }`}
                        >
                          <p className="text-xs font-semibold text-text-secondary mb-2">
                            {name2}
                          </p>
                          <p
                            className={`text-2xl font-bold transition-colors ${
                              winner === 2
                                ? "text-orange-600 dark:text-orange-400"
                                : "text-text-primary"
                            }`}
                          >
                            {stat.format(val2)}
                          </p>
                        </motion.div>
                      </div>
                    </div>
                  </Card>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Qualitative Features */}
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-start gap-2 sm:gap-3"
        >
          <Lightbulb className="w-5 sm:w-6 h-5 sm:h-6 text-primary flex-shrink-0 mt-1" />
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-text-primary">
            Characteristics
          </h2>
        </motion.div>

        <div className="space-y-4 sm:space-y-5">
          {stats2.map((stat, idx) => {
            const Icon = stat.icon;
            const val1 = stats1[stat.key];
            const val2 = stats2Data[stat.key];

            return (
              <motion.div key={stat.key} variants={itemVariants}>
                <Card className="p-6 relative overflow-hidden bg-white/80 dark:bg-primary/15 border-border/50 backdrop-blur-sm hover:shadow-lg transition-all duration-300">
                  {/* Animated background */}
                  <motion.div
                    className={`absolute inset-0 opacity-0 group-hover:opacity-5 bg-gradient-to-br ${stat.color}`}
                    animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      repeatType: "reverse",
                      delay: idx * 0.1,
                    }}
                  />

                  {/* Content */}
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                      <motion.div
                        className={`w-12 h-12 rounded-lg bg-gradient-to-br ${stat.color} p-2 flex items-center justify-center`}
                        whileHover={{ scale: 1.1 }}
                      >
                        <Icon className="w-6 h-6 text-white" />
                      </motion.div>
                      <h3 className="font-semibold text-lg text-text-primary">
                        {stat.label}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + idx * 0.05, duration: 0.4 }}
                      >
                        <p className="text-xs font-semibold text-text-secondary mb-3">
                          {name1}
                        </p>
                        <Badge
                          variant="secondary"
                          className="text-xs px-3 py-1 bg-primary/20 text-primary border-primary/30"
                        >
                          {val1}
                        </Badge>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + idx * 0.05, duration: 0.4 }}
                      >
                        <p className="text-xs font-semibold text-text-secondary mb-3">
                          {name2}
                        </p>
                        <Badge
                          variant="secondary"
                          className="text-xs px-3 py-1 bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-500/30"
                        >
                          {val2}
                        </Badge>
                      </motion.div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
