"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <motion.div
      className={cn(
        "relative overflow-hidden rounded-lg bg-gradient-to-r from-gray-200 via-gray-150 to-gray-200 dark:from-gray-800 dark:via-gray-750 dark:to-gray-800",
        className
      )}
      animate={{
        backgroundPosition: ["200% 0", "-200% 0"],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: "linear",
      }}
      style={{
        backgroundSize: "200% 100%",
      }}
      {...(props as any)}
    />
  );
}

export { Skeleton };
