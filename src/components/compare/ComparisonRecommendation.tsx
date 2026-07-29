"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, Zap } from "lucide-react";
import { UserProfile } from "@/constants/profiles";

interface RecommendationItem {
  text: string;
}

interface ComparisonRecommendationProps {
  neighborhood1: string;
  neighborhood2: string;
  winner: 1 | 2;
  recommendation: string;
  betterFor: RecommendationItem[];
  considerIf: RecommendationItem[];
  profile: UserProfile | null;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.4,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4 },
  },
};

export function ComparisonRecommendation({
  neighborhood1,
  neighborhood2,
  winner,
  recommendation,
  betterFor,
  considerIf,
  profile,
}: ComparisonRecommendationProps) {
  const winnerName = winner === 1 ? neighborhood1 : neighborhood2;
  const winnerColor = winner === 1 ? "from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/20" : "from-orange-50 to-orange-100/50 dark:from-orange-950/20 dark:to-orange-900/20";

  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <div className="flex items-center gap-2">
        <Zap className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          AI Recommendation
        </h2>
      </div>

      {/* Winner recommendation card */}
      <motion.div variants={itemVariants}>
        <Card
          className={`p-8 bg-gradient-to-br ${winnerColor} border-0`}
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Badge className="bg-primary text-white gap-2 mt-1">
                ✨ Best Match
              </Badge>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {winnerName} is the better choice for you
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {recommendation}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Better For / Consider If Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Better For */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 border-green-200 dark:border-green-900/50 bg-green-50 dark:bg-green-950/20 h-full">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Best for {profile}
                </h3>
              </div>

              <ul className="space-y-2">
                {betterFor.map((item, idx) => (
                  <motion.li
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + idx * 0.05, duration: 0.3 }}
                    className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300"
                  >
                    <span className="text-green-600 dark:text-green-400 mt-0.5">
                      →
                    </span>
                    <span>{item.text}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </Card>
        </motion.div>

        {/* Consider If */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 border-orange-200 dark:border-orange-900/50 bg-orange-50 dark:bg-orange-950/20 h-full">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Consider if You Need
                </h3>
              </div>

              <ul className="space-y-2">
                {considerIf.map((item, idx) => (
                  <motion.li
                    key={idx}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + idx * 0.05, duration: 0.3 }}
                    className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300"
                  >
                    <span className="text-orange-600 dark:text-orange-400 mt-0.5">
                      ⚠
                    </span>
                    <span>{item.text}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Summary note */}
      <motion.div
        variants={itemVariants}
        className="text-center p-4 bg-gray-100 dark:bg-gray-900 rounded-lg"
      >
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Recommendation based on comprehensive analysis of 6 key factors{profile && ` and ${profile.toLowerCase()} profile preferences`}
        </p>
      </motion.div>
    </motion.section>
  );
}
