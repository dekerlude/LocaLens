"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { UserProfile, PROFILE_DEFINITIONS } from "@/constants/profiles";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Zap } from "lucide-react";

interface AISummaryCardProps {
  summary: string;
  profile: UserProfile | null;
  loading?: boolean;
  error?: string;
}

function AISummaryCardComponent({
  summary,
  profile,
  loading = false,
  error,
}: AISummaryCardProps) {
  if (loading) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="flex-shrink-0"
            >
              <Sparkles className="w-6 h-6 text-primary" />
            </motion.div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">
                AI Summary
              </h2>
              <p className="text-sm text-text-secondary">
                Analyzing your personalized fit...
              </p>
            </div>
          </div>
        </div>

        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary to-primary-hover rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl -z-10" />

          <Card className="p-8 space-y-4 bg-white/80 dark:bg-primary/15 border-border/50 backdrop-blur-sm">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </Card>
        </div>
      </motion.section>
    );
  }

  if (error) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="space-y-6"
      >
        <div className="flex items-center gap-3">
          <Zap className="w-6 h-6 text-red-500" />
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">
            Unable to Generate Summary
          </h2>
        </div>
        <Card className="p-8 bg-red-50/50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-900/50 backdrop-blur-sm">
          <p className="text-red-700 dark:text-red-300">{error}</p>
        </Card>
      </motion.section>
    );
  }

  if (!summary) {
    return null;
  }

  const profileDef = profile ? PROFILE_DEFINITIONS[profile] : null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="flex-shrink-0"
          >
            <Sparkles className="w-6 h-6 text-primary" />
          </motion.div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">
              AI Summary
            </h2>
            <p className="text-sm text-text-secondary">
              Personalized insights for your profile
            </p>
          </div>
        </div>
        {profileDef && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <Badge variant="outline" className="gap-2 text-sm px-4 py-2 border-primary/30 bg-primary/5">
              <span className="text-lg">{profileDef.icon}</span>
              <span className="font-semibold text-primary">
                {profileDef.label}
              </span>
            </Badge>
          </motion.div>
        )}
      </div>

      {/* Summary Card */}
      <div className="relative group">
        {/* Gradient border glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary to-primary-hover rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl -z-10" />

        {/* Card */}
        <Card className="p-10 relative overflow-hidden bg-gradient-to-br from-white/90 to-gray-50/50 dark:from-primary/20 dark:to-primary/10 border-border/50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
          {/* Animated background gradient */}
          <motion.div
            className="absolute inset-0 opacity-0 group-hover:opacity-10"
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%"],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              repeatType: "reverse",
            }}
            style={{
              backgroundImage:
                "linear-gradient(135deg, var(--tw-gradient-from), var(--tw-gradient-to))",
            }}
          />

          {/* Content */}
          <div className="relative z-10">
            {/* Summary text with line animation */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-base sm:text-lg text-text-primary leading-relaxed whitespace-pre-line font-medium"
            >
              {summary}
            </motion.p>

            {/* Accent line at bottom */}
            <motion.div
              className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-primary via-primary to-transparent"
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ delay: 1.2, duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </Card>
      </div>

      {/* Footer note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="flex items-start gap-2 text-xs text-text-secondary"
      >
        <Sparkles className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
        <span>
          This analysis is AI-generated based on patterns from 10,000+ neighborhoods.{" "}
          <span className="text-text-tertiary">Always verify with local research.</span>
        </span>
      </motion.div>
    </motion.section>
  );
}

export const AISummaryCard = memo(AISummaryCardComponent);
