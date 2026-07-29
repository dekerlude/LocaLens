"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { ArrowRight, MapPin, Zap, Shield } from "lucide-react";
import { hoverLift } from "@/hooks/usePageAnimation";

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
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 dark:from-gray-950 dark:to-gray-900">
      <motion.div
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Hero Section */}
        <motion.div className="text-center mb-12 sm:mb-20" variants={itemVariants}>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4 sm:mb-6">
            Find Your Perfect
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Neighborhood
            </span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-6 sm:mb-8 px-2">
            AI-powered insights to help you discover neighborhoods that match your lifestyle and priorities.
          </p>
          <Button
            onClick={() => router.push("/app")}
            size="lg"
            className="gap-2 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-gray-950"
            aria-label="Get started with neighborhood search"
          >
            Get Started <ArrowRight className="w-4 h-4" />
          </Button>
        </motion.div>

        {/* Premium Features Section */}
        <motion.div className="grid md:grid-cols-3 gap-6 mb-20" variants={containerVariants}>
          {/* Feature Card 1 */}
          <motion.div
            variants={itemVariants}
            {...hoverLift}
            className="group relative"
          >
            {/* Gradient border effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary to-primary-hover rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl -z-10" />

            {/* Glass card */}
            <motion.div
              className="relative h-full p-8 rounded-xl border border-border/50 bg-white/80 dark:bg-primary/20 backdrop-blur-xl shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden"
              whileHover={{ background: "rgba(255,255,255,0.85)" }}
            >
              {/* Animated gradient background */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                animate={{
                  backgroundPosition: ["0% 0%", "100% 100%"],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
              />

              {/* Content */}
              <div className="relative z-10">
                {/* Icon with hover animation */}
                <motion.div
                  className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mb-5 group-hover:shadow-lg transition-shadow"
                  whileHover={{ scale: 1.1, rotate: 10 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                >
                  <MapPin className="w-6 h-6 text-primary" />
                </motion.div>

                {/* Heading */}
                <h3 className="text-xl font-semibold text-text-primary mb-3 group-hover:text-primary transition-colors">
                  Search Neighborhoods
                </h3>

                {/* Description */}
                <p className="text-text-secondary leading-relaxed">
                  Explore neighborhoods across the city and discover detailed scores tailored to your needs.
                </p>

                {/* Subtle bottom accent */}
                <motion.div
                  className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-primary to-transparent opacity-0 group-hover:opacity-100"
                  initial={{ width: 0 }}
                  whileHover={{ width: "100%" }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                />
              </div>
            </motion.div>
          </motion.div>

          {/* Feature Card 2 */}
          <motion.div
            variants={itemVariants}
            {...hoverLift}
            className="group relative"
          >
            {/* Gradient border effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary-hover to-primary rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl -z-10" />

            {/* Glass card */}
            <motion.div
              className="relative h-full p-8 rounded-xl border border-border/50 bg-white/80 dark:bg-primary/20 backdrop-blur-xl shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden"
              whileHover={{ background: "rgba(255,255,255,0.85)" }}
            >
              {/* Animated gradient background */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                animate={{
                  backgroundPosition: ["0% 0%", "100% 100%"],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  repeatType: "reverse",
                  delay: 0.5,
                }}
              />

              {/* Content */}
              <div className="relative z-10">
                {/* Icon with hover animation */}
                <motion.div
                  className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mb-5 group-hover:shadow-lg transition-shadow"
                  whileHover={{ scale: 1.1, rotate: -10 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                >
                  <Zap className="w-6 h-6 text-primary" />
                </motion.div>

                {/* Heading */}
                <h3 className="text-xl font-semibold text-text-primary mb-3 group-hover:text-primary transition-colors">
                  Personalized Scoring
                </h3>

                {/* Description */}
                <p className="text-text-secondary leading-relaxed">
                  Get scores tailored to your lifestyle: Student, Professional, or Family with AI-driven analysis.
                </p>

                {/* Subtle bottom accent */}
                <motion.div
                  className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-primary to-transparent opacity-0 group-hover:opacity-100"
                  initial={{ width: 0 }}
                  whileHover={{ width: "100%" }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                />
              </div>
            </motion.div>
          </motion.div>

          {/* Feature Card 3 */}
          <motion.div
            variants={itemVariants}
            {...hoverLift}
            className="group relative"
          >
            {/* Gradient border effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary-hover via-primary to-primary-hover rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl -z-10" />

            {/* Glass card */}
            <motion.div
              className="relative h-full p-8 rounded-xl border border-border/50 bg-white/80 dark:bg-primary/20 backdrop-blur-xl shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden"
              whileHover={{ background: "rgba(255,255,255,0.85)" }}
            >
              {/* Animated gradient background */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                animate={{
                  backgroundPosition: ["0% 0%", "100% 100%"],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  repeatType: "reverse",
                  delay: 1,
                }}
              />

              {/* Content */}
              <div className="relative z-10">
                {/* Icon with hover animation */}
                <motion.div
                  className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mb-5 group-hover:shadow-lg transition-shadow"
                  whileHover={{ scale: 1.1, rotate: 10 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                >
                  <Shield className="w-6 h-6 text-primary" />
                </motion.div>

                {/* Heading */}
                <h3 className="text-xl font-semibold text-text-primary mb-3 group-hover:text-primary transition-colors">
                  AI Insights
                </h3>

                {/* Description */}
                <p className="text-text-secondary leading-relaxed">
                  Understand why a neighborhood is right for you with AI-generated summaries and detailed analysis.
                </p>

                {/* Subtle bottom accent */}
                <motion.div
                  className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-primary to-transparent opacity-0 group-hover:opacity-100"
                  initial={{ width: 0 }}
                  whileHover={{ width: "100%" }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* AI Preview Section */}
        <motion.div variants={itemVariants} className="mb-12 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto px-2"
          >
            {/* Header */}
            <div className="text-center mb-8 sm:mb-12">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="inline-block px-3 py-2 rounded-full bg-primary/10 border border-primary/20 text-xs sm:text-sm font-medium text-primary mb-4"
              >
                ✨ See It In Action
              </motion.div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-text-primary mb-3">
                AI-Powered Analysis
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-text-secondary max-w-2xl mx-auto">
                Watch how our AI evaluates a neighborhood across multiple factors in real-time.
              </p>
            </div>

            {/* AI Preview Card */}
            <div className="relative group">
              {/* Gradient border glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary to-primary-hover rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl -z-10" />

              {/* Main Card */}
              <motion.div
                className="relative p-6 sm:p-8 md:p-12 rounded-2xl border border-border/50 bg-white/90 dark:bg-primary/20 backdrop-blur-xl shadow-lg hover:shadow-2xl transition-shadow duration-300 overflow-hidden"
                whileHover={{ background: "rgba(255, 255, 255, 0.95)" }}
              >
                {/* Animated background gradient */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  animate={{
                    backgroundPosition: ["0% 0%", "100% 100%"],
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    repeatType: "reverse",
                  }}
                />

                {/* Content */}
                <div className="relative z-10">
                  {/* Neighborhood Header */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="mb-8 flex items-center gap-3"
                  >
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
                      <svg
                        className="w-6 h-6 text-primary"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10.5 1.5H5.25A3.75 3.75 0 001.5 5.25v9.5A3.75 3.75 0 005.25 18.5h9.5a3.75 3.75 0 003.75-3.75v-5.25" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-text-primary">
                        Brooklyn Heights
                      </h3>
                      <p className="text-text-secondary">Brooklyn, New York</p>
                    </div>
                  </motion.div>

                  {/* Overall Score */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                    className="mb-10 p-6 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20"
                  >
                    <p className="text-text-secondary text-sm font-medium mb-2">
                      AI Score
                    </p>
                    <div className="flex items-baseline gap-2">
                      <AnimatedNumber value={87} className="text-5xl font-bold text-primary" />
                      <span className="text-2xl text-text-secondary">/100</span>
                    </div>
                    <p className="text-sm text-text-secondary mt-3">
                      Excellent neighborhood match for most profiles
                    </p>
                  </motion.div>

                  {/* Score Grid */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 }}
                    className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10"
                  >
                    {[
                      { label: "Budget", value: 85, icon: "💰" },
                      { label: "Safety", value: 85, icon: "🛡️" },
                      { label: "Schools", value: 92, icon: "🎓" },
                      { label: "Commute", value: 72, icon: "🚗" },
                      { label: "Walkability", value: 79, icon: "🚶" },
                      { label: "Environment", value: 79, icon: "🌳" },
                    ].map((item, idx) => (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 + idx * 0.1 }}
                        className="p-4 rounded-lg bg-white/50 dark:bg-gray-800/30 border border-border/50 hover:border-primary/50 transition-colors group/item"
                      >
                        <p className="text-2xl mb-2">{item.icon}</p>
                        <p className="text-xs text-text-secondary font-medium mb-2">
                          {item.label}
                        </p>
                        <AnimatedNumber
                          value={item.value}
                          className="text-2xl font-bold text-primary"
                        />
                      </motion.div>
                    ))}
                  </motion.div>

                  {/* AI Recommendation */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 1.1 }}
                    className="p-6 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20"
                  >
                    <div className="flex gap-3">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="flex-shrink-0 w-6 h-6 text-primary text-lg"
                      >
                        🤖
                      </motion.div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-text-primary mb-2">
                          AI Recommendation
                        </p>
                        <p className="text-sm text-text-secondary leading-relaxed">
                          Brooklyn Heights is an excellent choice for families seeking quality education and safety. The neighborhood excels in schools and safety metrics, though budget considerations apply to renters. Strong infrastructure and walkability make it ideal for professionals seeking established communities.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          className="text-center bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-12 text-white"
          variants={itemVariants}
        >
          <h2 className="text-3xl font-bold mb-4">Ready to find your neighborhood?</h2>
          <p className="text-lg mb-8 text-blue-100">
            Start exploring in under 2 minutes.
          </p>
          <Button
            onClick={() => router.push("/app")}
            variant="secondary"
            size="lg"
            className="gap-2"
          >
            Search Now <ArrowRight className="w-4 h-4" />
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
