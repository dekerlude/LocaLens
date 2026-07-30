'use client'

import { motion } from 'framer-motion'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface ScoreBreakdownProps {
  personalizedScore: number
  priorities: string[]
}

export default function ScoreBreakdown({
  personalizedScore,
  priorities,
}: ScoreBreakdownProps) {
  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent'
    if (score >= 70) return 'Very Good'
    if (score >= 60) return 'Good'
    if (score >= 40) return 'Fair'
    return 'Poor'
  }

  const getScoreVariant = (score: number): 'default' | 'success' | 'warning' | 'danger' => {
    if (score >= 80) return 'success'
    if (score >= 60) return 'warning'
    if (score >= 40) return 'default'
    return 'danger'
  }

  return (
    <div className="space-y-8">
      {/* Score Display */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Card className="p-8 bg-gradient-to-br from-white via-white to-gray-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-950 border-0 shadow-xl">
          <div className="text-center">
            <p className="text-sm font-medium text-text-secondary uppercase tracking-wide mb-4">
              Your Personalized Score
            </p>
            <motion.div
              className="text-7xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {personalizedScore.toFixed(0)}
            </motion.div>
            <div className="flex items-center justify-center gap-3 mt-4">
              <p className="text-text-tertiary">/100</p>
              <Badge variant={getScoreVariant(personalizedScore)}>
                {getScoreLabel(personalizedScore)}
              </Badge>
            </div>
            <p className="text-text-secondary text-sm mt-6">
              Based on your top 5 priorities
            </p>
          </div>
        </Card>
      </motion.div>

      {/* Your Priorities */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <h3 className="text-xl font-bold text-text-primary mb-4">Ranked by You</h3>
        <div className="space-y-3">
          {priorities.map((priority, index) => (
            <motion.div
              key={priority}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 + index * 0.05 }}
              className="flex items-center gap-4 p-4 bg-secondary rounded-lg border border-border hover:border-primary/30 transition-colors"
            >
              <motion.div
                className="flex-shrink-0 w-9 h-9 flex items-center justify-center bg-gradient-primary text-text-primary rounded-full font-bold text-sm"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, delay: index * 0.1, repeat: Infinity }}
              >
                {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
              </motion.div>
              <span className="font-medium text-text-primary flex-1">{priority}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
