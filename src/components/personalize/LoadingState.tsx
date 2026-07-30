'use client'

import { motion } from 'framer-motion'
import { Skeleton } from '@/components/ui/skeleton'
import { AmbientBackground } from '@/components/common/AmbientBackground'

export default function LoadingState() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary via-secondary to-tertiary relative overflow-hidden">
      <AmbientBackground />

      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Header skeleton */}
          <motion.div
            className="space-y-4"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Skeleton className="h-10 w-3/4 mx-auto" />
            <Skeleton className="h-5 w-full max-w-xl mx-auto" />
          </motion.div>

          {/* Factors skeleton */}
          <div className="space-y-3 mt-12">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <Skeleton className="h-14 w-full" />
              </motion.div>
            ))}
          </div>

          {/* Button skeleton */}
          <Skeleton className="h-12 w-full mt-8" />
        </div>
      </div>
    </div>
  )
}
