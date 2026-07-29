"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User } from "lucide-react";
import { SavedNeighborhoods } from "@/components/profile/SavedNeighborhoods";
import { SearchHistory } from "@/components/profile/SearchHistory";
import { PreferencesSettings } from "@/components/profile/PreferencesSettings";
import { ThemeSettings } from "@/components/profile/ThemeSettings";
import { AccountSettings } from "@/components/profile/AccountSettings";

export default function ProfilePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-950 dark:to-gray-900">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-lg sticky top-0 z-40 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <motion.div whileHover={{ x: -2 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.back()}
                className="gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="flex items-center gap-4"
          >
            <motion.div
              className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center shadow-lg"
              whileHover={{ scale: 1.05 }}
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <User className="w-7 h-7 text-white" />
            </motion.div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
                Profile
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Manage your account, preferences, and settings
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Main content */}
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-24"
      >
        {/* Account Settings */}
        <section>
          <AccountSettings />
        </section>

        <motion.div
          className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent dark:via-gray-800"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          transition={{ duration: 0.6 }}
        />

        {/* Preferences */}
        <section>
          <PreferencesSettings />
        </section>

        <motion.div
          className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent dark:via-gray-800"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          transition={{ duration: 0.6 }}
        />

        {/* Theme */}
        <section>
          <ThemeSettings />
        </section>

        <motion.div
          className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent dark:via-gray-800"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          transition={{ duration: 0.6 }}
        />

        {/* Saved Neighborhoods */}
        <section>
          <SavedNeighborhoods />
        </section>

        <motion.div
          className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent dark:via-gray-800"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          transition={{ duration: 0.6 }}
        />

        {/* Search History */}
        <section className="pb-12">
          <SearchHistory />
        </section>
      </motion.main>
    </div>
  );
}
