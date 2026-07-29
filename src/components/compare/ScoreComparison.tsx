"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreCircle } from "@/components/common";
import { TrendingUp, Crown } from "lucide-react";
import { cardHover } from "@/hooks/usePageAnimation";

interface ScoreComparisonProps {
  name1: string;
  score1: number;
  name2: string;
  score2: number;
}

function getWinnerMessage(diff: number): string {
  if (diff === 0) return "Tied";
  return diff > 0 ? "Winner by " : "Behind by ";
}

export function ScoreComparison({
  name1,
  score1,
  name2,
  score2,
}: ScoreComparisonProps) {
  const diff = Math.abs(score1 - score2);
  const winner = score1 > score2 ? 1 : score2 > score1 ? 2 : 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="space-y-8"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-2"
      >
        <TrendingUp className="w-6 h-6 text-primary" />
        <h2 className="text-3xl sm:text-4xl font-bold text-text-primary">
          Overall Comparison
        </h2>
      </motion.div>

      {/* Side-by-side score circles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Neighborhood 1 */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="space-y-6"
        >
          <motion.div
            className="relative group h-full"
            {...cardHover}
          >
            {/* Gradient border glow */}
            <div
              className={`absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 blur-xl -z-10 ${
                winner === 1
                  ? "opacity-100 bg-gradient-to-r from-primary via-primary to-primary-hover"
                  : "group-hover:opacity-100 bg-gradient-to-r from-primary/30 to-primary/10"
              }`}
            />

            {/* Card */}
            <Card
              className={`p-10 flex flex-col items-center justify-center relative overflow-hidden backdrop-blur-sm transition-all duration-300 ${
                winner === 1
                  ? "ring-2 ring-primary border-primary/50 bg-gradient-to-br from-primary/20 to-primary/10 shadow-xl"
                  : "border-border/50 bg-white/80 dark:bg-primary/15 group-hover:shadow-lg"
              }`}
            >
              {/* Animated background */}
              <motion.div
                className={`absolute inset-0 ${
                  winner === 1 ? "opacity-20" : "opacity-0 group-hover:opacity-5"
                }`}
                animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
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
              <div className="relative z-10 text-center">
                <ScoreCircle score={score1} size="large" animated={true} />

                {winner === 1 && (
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 15,
                      delay: 1.5,
                    }}
                    className="mt-6 flex flex-col items-center gap-3"
                  >
                    <Badge className="bg-gradient-to-r from-primary to-primary-hover text-white gap-2 px-4 py-2">
                      <Crown className="w-4 h-4" />
                      <span>Winner</span>
                    </Badge>
                  </motion.div>
                )}

                {winner === 0 && diff === 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      delay: 1.5,
                    }}
                    className="mt-6"
                  >
                    <Badge variant="secondary">Perfect Tie</Badge>
                  </motion.div>
                )}
              </div>
            </Card>
          </motion.div>

          <motion.h3
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className={`text-2xl font-bold text-center transition-colors ${
              winner === 1 ? "text-primary" : "text-text-primary"
            }`}
          >
            {name1}
          </motion.h3>
        </motion.div>

        {/* Neighborhood 2 */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="space-y-6"
        >
          <motion.div
            className="relative group h-full"
            {...cardHover}
          >
            {/* Gradient border glow */}
            <div
              className={`absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 blur-xl -z-10 ${
                winner === 2
                  ? "opacity-100 bg-gradient-to-r from-orange-500 via-orange-600 to-red-600"
                  : "group-hover:opacity-100 bg-gradient-to-r from-orange-500/30 to-orange-600/10"
              }`}
            />

            {/* Card */}
            <Card
              className={`p-10 flex flex-col items-center justify-center relative overflow-hidden backdrop-blur-sm transition-all duration-300 ${
                winner === 2
                  ? "ring-2 ring-orange-600 border-orange-600/50 bg-gradient-to-br from-orange-500/20 to-orange-600/10 shadow-xl"
                  : "border-border/50 bg-white/80 dark:bg-primary/15 group-hover:shadow-lg"
              }`}
            >
              {/* Animated background */}
              <motion.div
                className={`absolute inset-0 ${
                  winner === 2 ? "opacity-20" : "opacity-0 group-hover:opacity-5"
                }`}
                animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  repeatType: "reverse",
                  delay: 0.5,
                }}
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, var(--tw-gradient-from), var(--tw-gradient-to))",
                }}
              />

              {/* Content */}
              <div className="relative z-10 text-center">
                <ScoreCircle score={score2} size="large" animated={true} />

                {winner === 2 && (
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 15,
                      delay: 1.5,
                    }}
                    className="mt-6 flex flex-col items-center gap-3"
                  >
                    <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white gap-2 px-4 py-2">
                      <Crown className="w-4 h-4" />
                      <span>Winner</span>
                    </Badge>
                  </motion.div>
                )}

                {winner === 0 && diff === 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      delay: 1.5,
                    }}
                    className="mt-6"
                  >
                    <Badge variant="secondary">Perfect Tie</Badge>
                  </motion.div>
                )}
              </div>
            </Card>
          </motion.div>

          <motion.h3
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className={`text-2xl font-bold text-center transition-colors ${
              winner === 2 ? "text-orange-600 dark:text-orange-400" : "text-text-primary"
            }`}
          >
            {name2}
          </motion.h3>
        </motion.div>
      </div>

      {/* Difference indicator */}
      {diff > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="p-6 bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 rounded-xl border border-primary/20 backdrop-blur-sm"
        >
          <p className="text-center font-semibold text-text-primary">
            <span className="text-text-secondary">
              {getWinnerMessage(diff)}
            </span>
            <motion.span
              className={`ml-2 ${
                winner === 1
                  ? "text-primary"
                  : "text-orange-600 dark:text-orange-400"
              }`}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.8 }}
            >
              {diff} points
            </motion.span>
          </p>
        </motion.div>
      )}
    </motion.section>
  );
}
