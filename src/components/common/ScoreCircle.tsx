"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface ScoreCircleProps {
  score: number;
  size?: "small" | "medium" | "large";
  animated?: boolean;
}

const SIZES = {
  small: 240,
  medium: 260,
  large: 280,
};

function getScoreColor(score: number): string {
  if (score >= 80) return "#10b981";
  if (score >= 60) return "#f59e0b";
  if (score >= 40) return "#f97316";
  return "#ef4444";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Fair";
  return "Poor";
}

export function ScoreCircle({
  score,
  size = "large",
  animated = true,
}: ScoreCircleProps) {
  const diameter = SIZES[size];
  const radius = diameter / 2;
  const circumference = 2 * Math.PI * (radius - 8);
  const strokeDashoffset = circumference * (1 - score / 100);
  const color = getScoreColor(score);
  const label = getScoreLabel(score);

  const prefersReducedMotion = useReducedMotion();
  const [displayScore, setDisplayScore] = useState(animated && !prefersReducedMotion ? 0 : score);

  useEffect(() => {
    if (!animated || prefersReducedMotion) {
      setDisplayScore(score);
      return;
    }

    let startTime: number;
    const animateDuration = 1200;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / animateDuration, 1);
      const currentNumber = Math.floor(progress * score);

      setDisplayScore(currentNumber);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [score, animated, prefersReducedMotion]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="flex items-center justify-center"
    >
      {!prefersReducedMotion && (
        <motion.div
          className="absolute w-full h-full rounded-full"
          style={{
            background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`,
            filter: "blur(20px)",
          }}
          animate={{
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
        />
      )}

      <div style={{ width: diameter, height: diameter }} className="relative">
        <svg
          width={diameter}
          height={diameter}
          className="absolute inset-0"
          style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.05))" }}
        >
          <circle
            cx={radius}
            cy={radius}
            r={radius - 8}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-gray-200 dark:text-gray-700"
          />

          <motion.circle
            cx={radius}
            cy={radius}
            r={radius - 8}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={
              animated && !prefersReducedMotion
                ? { strokeDashoffset }
                : { strokeDashoffset }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 1.2,
              ease: "easeOut",
            }}
            strokeLinecap="round"
            style={{ transformOrigin: `${radius}px ${radius}px` }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div
            className="text-5xl font-bold transition-colors duration-300"
            style={{ color }}
          >
            {displayScore}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">/100</div>
          <div
            className="text-sm font-medium mt-1 transition-colors duration-300"
            style={{ color }}
          >
            {label}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
