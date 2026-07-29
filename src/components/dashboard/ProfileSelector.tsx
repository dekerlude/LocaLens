"use client";

import { motion } from "framer-motion";
import { memo, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { UserProfile, PROFILE_DEFINITIONS } from "@/constants/profiles";
import { CheckCircle2, Sparkles } from "lucide-react";

interface ProfileSelectorProps {
  selectedProfile: UserProfile | null;
  onSelect: (profile: UserProfile) => void;
  loading?: boolean;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4 },
  },
};

function ProfileSelectorComponent({
  selectedProfile,
  onSelect,
  loading = false,
}: ProfileSelectorProps) {
  const handleSelect = useCallback((profile: UserProfile) => {
    onSelect(profile);
  }, [onSelect]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6 }}
      className="space-y-6 sm:space-y-8 px-2 sm:px-0"
    >
      {/* Header */}
      <div>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-start gap-2 sm:gap-3 mb-2"
        >
          <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0 mt-1" />
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-text-primary">
            Personalize Your Score
          </h2>
        </motion.div>
        <p className="text-sm sm:text-base md:text-lg text-text-secondary">
          Select your profile to see how this neighborhood matches your lifestyle and priorities
        </p>
      </div>

      {/* Profile Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
      >
        {(Object.keys(PROFILE_DEFINITIONS) as UserProfile[]).map(
          (profile, idx) => {
            const def = PROFILE_DEFINITIONS[profile];
            const isSelected = selectedProfile === profile;

            return (
              <motion.button
                key={profile}
                variants={itemVariants}
                onClick={() => handleSelect(profile)}
                disabled={loading}
                className="text-left focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-gray-950 rounded-2xl transition-all"
                whileHover={{ scale: isSelected ? 1 : 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="relative group h-full">
                  {/* Gradient border glow */}
                  <div
                    className={`absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 blur-xl -z-10 ${
                      isSelected
                        ? "opacity-100 bg-gradient-to-r from-primary via-primary to-primary-hover"
                        : "group-hover:opacity-100 bg-gradient-to-r from-primary/30 to-primary/10"
                    }`}
                  />

                  {/* Card */}
                  <Card
                    className={`p-8 h-full transition-all relative overflow-hidden backdrop-blur-sm ${
                      isSelected
                        ? "ring-2 ring-primary border-primary/50 bg-gradient-to-br from-primary/20 to-primary/10 shadow-xl"
                        : "border-border/50 bg-white/80 dark:bg-primary/15 hover:shadow-lg group-hover:border-primary/50"
                    }`}
                  >
                    {/* Animated background */}
                    <motion.div
                      className={`absolute inset-0 ${
                        isSelected
                          ? "opacity-20"
                          : "opacity-0 group-hover:opacity-5"
                      }`}
                      animate={{
                        backgroundPosition: ["0% 0%", "100% 100%"],
                      }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        repeatType: "reverse",
                        delay: idx * 0.2,
                      }}
                      style={{
                        backgroundImage:
                          "linear-gradient(135deg, var(--tw-gradient-from), var(--tw-gradient-to))",
                      }}
                    />

                    {/* Content */}
                    <div className="relative z-10">
                      {/* Icon and Check */}
                      <div className="flex items-start justify-between mb-5">
                        <motion.div
                          className="text-5xl"
                          animate={isSelected ? { scale: 1.1 } : { scale: 1 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          {def.icon}
                        </motion.div>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{
                              type: "spring",
                              stiffness: 200,
                              damping: 15,
                            }}
                          >
                            <CheckCircle2 className="w-6 h-6 text-primary" />
                          </motion.div>
                        )}
                      </div>

                      {/* Title */}
                      <h3
                        className={`text-xl font-bold mb-3 transition-colors ${
                          isSelected
                            ? "text-primary"
                            : "text-text-primary group-hover:text-primary"
                        }`}
                      >
                        {def.label}
                      </h3>

                      {/* Description */}
                      <p
                        className={`text-sm leading-relaxed transition-colors ${
                          isSelected
                            ? "text-text-primary/80"
                            : "text-text-secondary"
                        }`}
                      >
                        {def.description}
                      </p>

                      {/* Select indicator */}
                      {!isSelected && (
                        <motion.div
                          className="mt-5 pt-5 border-t border-border/50 flex items-center gap-2 text-xs text-primary font-medium"
                          animate={{ x: [0, 3, 0] }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            delay: idx * 0.2,
                          }}
                        >
                          Click to select →
                        </motion.div>
                      )}
                    </div>
                  </Card>
                </div>
              </motion.button>
            );
          }
        )}
      </motion.div>
    </motion.section>
  );
}

export const ProfileSelector = memo(ProfileSelectorComponent);
