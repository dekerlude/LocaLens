"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Share2, Download, Zap } from "lucide-react";

interface ComparisonHeaderProps {
  neighborhood1: string;
  neighborhood2: string;
  onBack: () => void;
  onShare: () => void;
  onExport: () => void;
}

export function ComparisonHeader({
  neighborhood1,
  neighborhood2,
  onBack,
  onShare,
  onExport,
}: ComparisonHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="sticky top-0 z-30 border-b border-border/50 bg-gradient-to-b from-white/80 to-white/40 dark:from-primary/20 dark:to-primary/10 backdrop-blur-xl shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Actions Row */}
        <div className="flex items-center justify-between mb-6">
          <motion.button
            whileHover={{ x: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={onBack}
            className="inline-flex items-center gap-2 text-primary hover:text-primary-hover transition-colors font-medium text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </motion.button>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onShare}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-medium text-sm transition-colors border border-primary/20 hover:border-primary/50"
            >
              <Share2 className="w-4 h-4" />
              Share
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onExport}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-medium text-sm transition-colors border border-primary/20 hover:border-primary/50"
            >
              <Download className="w-4 h-4" />
              Export
            </motion.button>
          </div>
        </div>

        {/* Title Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="flex items-center justify-center gap-3 sm:gap-6 flex-wrap"
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-2"
          >
            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
              {neighborhood1}
            </h1>
          </motion.div>

          <motion.div
            className="flex items-center gap-2 text-text-secondary"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Zap className="w-5 h-5 text-primary" />
            <span className="text-lg sm:text-xl font-semibold">vs</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="flex items-center gap-2"
          >
            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
              {neighborhood2}
            </h1>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
