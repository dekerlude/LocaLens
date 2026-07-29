"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Clock, X } from "lucide-react";

interface RecentSearch {
  id: string;
  name: string;
  location: string;
  timestamp: Date;
}

interface RecentSearchesProps {
  searches: RecentSearch[];
  onSelect: (id: string) => void;
  onClear: (id: string) => void;
  maxItems?: number;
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
    transition: { duration: 0.4 },
  },
  exit: {
    opacity: 0,
    x: 20,
    transition: { duration: 0.3 },
  },
};

function formatTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export function RecentSearches({
  searches,
  onSelect,
  onClear,
  maxItems = 5,
}: RecentSearchesProps) {
  const displaySearches = searches.slice(0, maxItems);

  if (displaySearches.length === 0) {
    return null;
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3">
        <motion.div animate={{ y: [0, -2, 0] }} transition={{ duration: 2, repeat: Infinity }}>
          <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </motion.div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Recent Searches
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Quickly jump back to your recent neighborhoods
          </p>
        </div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-2"
      >
        {displaySearches.map((search) => (
          <motion.div
            key={search.id}
            variants={itemVariants}
            layout
          >
            <Card className="p-4 flex items-center justify-between hover:shadow-md dark:hover:bg-gray-800/50 transition-all cursor-pointer group border border-gray-200 dark:border-gray-700/50">
              <motion.button
                onClick={() => onSelect(search.id)}
                className="flex-1 text-left group-hover:scale-[1.01]"
                whileHover={{ x: 4 }}
              >
                <h4 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {search.name}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {search.location}
                  </p>
                  <span className="text-xs text-gray-400 dark:text-gray-600">
                    •
                  </span>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    {formatTime(search.timestamp)}
                  </p>
                </div>
              </motion.button>

              <motion.button
                onClick={() => onClear(search.id)}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors ml-2 flex-shrink-0"
                aria-label={`Clear ${search.name}`}
              >
                <X className="w-4 h-4 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors" />
              </motion.button>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </motion.section>
  );
}
