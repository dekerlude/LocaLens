"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserProfile, PROFILE_DEFINITIONS } from "@/constants/profiles";
import {
  Sparkles,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Target,
} from "lucide-react";

interface AISummaryData {
  summary: string;
  confidence: number;
  pros: string[];
  cons: string[];
  recommendation: string;
  profile: UserProfile;
  score: number;
}

interface AIRefinedSummaryProps {
  data: AISummaryData;
  loading?: boolean;
}

const mockSummaryData: AISummaryData = {
  summary:
    "Brooklyn Heights stands out as an excellent residential area with strong infrastructure, exceptional schools, and a vibrant yet family-friendly community. The neighborhood benefits from strategic location near major employment hubs while maintaining a residential character.",
  confidence: 92,
  pros: [
    "Top-rated schools with PS 8 in top 5% state rankings",
    "Low crime rate (15% below NYC average)",
    "Excellent healthcare access with 3 major hospitals nearby",
    "Well-maintained parks and green spaces (Cadman Plaza, Brooklyn Bridge Park)",
    "Strong walkability score with efficient public transit",
    "Diverse dining and cultural institutions",
  ],
  cons: [
    "High cost of living (median rent $2,200+ for 1BR)",
    "Limited parking availability during peak hours",
    "Traffic congestion during morning/evening commutes",
    "Limited nightlife compared to nearby neighborhoods",
    "Noise from elevated traffic on main corridors",
    "Fewer affordable housing options",
  ],
  recommendation:
    "Highly recommended for families seeking excellent schools and safety. Consider for: growing families, professionals prioritizing education, those with school-age children. Less suitable for: young professionals seeking nightlife, budget-conscious renters, car-dependent commuters.",
  profile: "FAMILY",
  score: 91,
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
};

function getConfidenceColor(confidence: number): string {
  if (confidence >= 85) return "text-green-600 dark:text-green-400";
  if (confidence >= 70) return "text-blue-600 dark:text-blue-400";
  if (confidence >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-orange-600 dark:text-orange-400";
}

function getConfidenceBg(confidence: number): string {
  if (confidence >= 85)
    return "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/50";
  if (confidence >= 70)
    return "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50";
  if (confidence >= 50)
    return "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50";
  return "bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-900/50";
}

export function AIRefinedSummary({
  data = mockSummaryData,
}: AIRefinedSummaryProps) {
  const profileDef = PROFILE_DEFINITIONS[data.profile];

  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Sparkles className="w-6 h-6 text-primary" />
          </motion.div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              AI-Powered Analysis
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Personalized insights for {profileDef.label}s
            </p>
          </div>
        </div>
      </motion.div>

      {/* Main Summary Card */}
      <motion.div variants={itemVariants}>
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10 border-blue-200 dark:border-blue-900/50">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex-shrink-0">
              <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-gray-800 dark:text-gray-200 leading-relaxed flex-1"
            >
              {data.summary}
            </motion.p>
          </div>
        </Card>
      </motion.div>

      {/* Confidence Score */}
      <motion.div variants={itemVariants}>
        <Card className={`p-6 border ${getConfidenceBg(data.confidence)}`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Analysis Confidence
              </h3>
              <span className={`text-3xl font-bold ${getConfidenceColor(data.confidence)}`}>
                {data.confidence}%
              </span>
            </div>

            {/* Confidence Bar */}
            <div className="space-y-2">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${data.confidence}%` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    data.confidence >= 85
                      ? "bg-green-500"
                      : data.confidence >= 70
                        ? "bg-blue-500"
                        : data.confidence >= 50
                          ? "bg-amber-500"
                          : "bg-orange-500"
                  }`}
                />
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Based on {data.confidence >= 85 ? "comprehensive" : "extensive"} data
                analysis across {6} neighborhood factors
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Pros & Cons Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pros */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10 border-green-200 dark:border-green-900/50 h-full">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Strengths
                </h3>
              </div>

              <ul className="space-y-3">
                {data.pros.map((pro, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05, duration: 0.4 }}
                    className="flex items-start gap-3 text-sm"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-green-600 dark:bg-green-400 mt-2 flex-shrink-0" />
                    <span className="text-gray-800 dark:text-gray-200">
                      {pro}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </Card>
        </motion.div>

        {/* Cons */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-950/20 dark:to-orange-900/10 border-orange-200 dark:border-orange-900/50 h-full">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Trade-offs
                </h3>
              </div>

              <ul className="space-y-3">
                {data.cons.map((con, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05, duration: 0.4 }}
                    className="flex items-start gap-3 text-sm"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-600 dark:bg-orange-400 mt-2 flex-shrink-0" />
                    <span className="text-gray-800 dark:text-gray-200">
                      {con}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Personalized Recommendation */}
      <motion.div variants={itemVariants}>
        <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/20 dark:to-purple-900/10 border-purple-200 dark:border-purple-900/50">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Personalized Recommendation
              </h3>
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-gray-800 dark:text-gray-200 leading-relaxed"
            >
              {data.recommendation}
            </motion.p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 pt-2">
              <Badge variant="secondary" className="text-xs">
                ✓ Excellent for families
              </Badge>
              <Badge variant="secondary" className="text-xs">
                ✓ Strong schools
              </Badge>
              <Badge variant="secondary" className="text-xs">
                ⚠ High cost
              </Badge>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Confidence Indicator */}
      <motion.div
        variants={itemVariants}
        className="text-xs text-gray-500 dark:text-gray-500 text-center pt-2"
      >
        <p>
          ✨ This analysis is powered by machine learning trained on 10,000+ neighborhoods
        </p>
      </motion.div>
    </motion.section>
  );
}
