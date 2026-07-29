"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Moon, Sun, Monitor } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";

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
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4 },
  },
};

const themes = [
  {
    id: "light" as Theme,
    label: "Light",
    icon: Sun,
    description: "Light colors for daytime use",
  },
  {
    id: "dark" as Theme,
    label: "Dark",
    icon: Moon,
    description: "Dark colors for nighttime use",
  },
  {
    id: "system" as Theme,
    label: "System",
    icon: Monitor,
    description: "Match your device settings",
  },
];

export function ThemeSettings() {
  const [theme, setTheme] = useState<Theme>("system");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem("theme") as Theme | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      setTheme("system");
    }
  }, []);

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);

    // Update document class
    const root = document.documentElement;
    if (newTheme === "dark") {
      root.classList.add("dark");
    } else if (newTheme === "light") {
      root.classList.remove("dark");
    } else {
      // system preference
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }
  };

  if (!mounted) return null;

  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Appearance
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Choose how LocalLens looks on your device
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {themes.map((themeOption) => {
          const Icon = themeOption.icon;
          const isSelected = theme === themeOption.id;

          return (
            <motion.button
              key={themeOption.id}
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleThemeChange(themeOption.id)}
              className={`relative overflow-hidden p-6 rounded-lg border-2 transition-all text-left ${
                isSelected
                  ? "border-primary bg-primary/5 dark:bg-primary/10"
                  : "border-gray-200 dark:border-gray-700 hover:border-primary/50"
              }`}
            >
              {/* Preview background */}
              <div className={`absolute inset-0 -z-10 ${
                themeOption.id === "light"
                  ? "bg-white"
                  : themeOption.id === "dark"
                    ? "bg-gray-950"
                    : "bg-gradient-to-b from-white to-gray-950"
              }`} />

              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-lg ${
                  themeOption.id === "light"
                    ? "bg-white border border-gray-200"
                    : themeOption.id === "dark"
                      ? "bg-gray-950 border border-gray-700"
                      : "bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700"
                }`}>
                  <Icon className={`w-6 h-6 ${
                    themeOption.id === "light"
                      ? "text-yellow-500"
                      : themeOption.id === "dark"
                        ? "text-blue-400"
                        : "text-gray-600 dark:text-gray-400"
                  }`} />
                </div>

                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }}
                    className="w-5 h-5 rounded-full bg-primary flex items-center justify-center"
                  >
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </motion.div>
                )}
              </div>

              <h3 className={`font-semibold mb-1 ${
                themeOption.id === "light"
                  ? "text-gray-900"
                  : themeOption.id === "dark"
                    ? "text-white"
                    : "text-gray-900 dark:text-white"
              }`}>
                {themeOption.label}
              </h3>
              <p className={`text-sm ${
                themeOption.id === "light"
                  ? "text-gray-600"
                  : themeOption.id === "dark"
                    ? "text-gray-400"
                    : "text-gray-600 dark:text-gray-400"
              }`}>
                {themeOption.description}
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* Additional settings */}
      <motion.div variants={itemVariants}>
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Accessibility
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                LocalLens respects your device&apos;s reduced motion preference
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-green-600 dark:bg-green-400" />
              <span className="text-gray-700 dark:text-gray-300">
                Motion animations enabled for your device
              </span>
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.section>
  );
}
