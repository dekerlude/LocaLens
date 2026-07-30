"use client";

import { motion } from "framer-motion";

interface AmbientBackgroundProps {
  className?: string;
}

export function AmbientBackground({ className = "" }: AmbientBackgroundProps) {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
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
    </div>
  );
}
