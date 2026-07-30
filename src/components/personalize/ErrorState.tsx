'use client'

import { motion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { AmbientBackground } from '@/components/common/AmbientBackground'

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary via-secondary to-tertiary flex items-center justify-center relative overflow-hidden">
      <AmbientBackground />

      <motion.div
        className="max-w-md w-full mx-auto px-4 relative z-10"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="p-8 bg-secondary border border-danger/30 text-center">
          <motion.div
            className="mb-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
          >
            <AlertCircle className="w-12 h-12 text-danger mx-auto" />
          </motion.div>
          <h2 className="text-2xl font-bold text-danger mb-3">Something Went Wrong</h2>
          <p className="text-text-secondary mb-8 leading-relaxed">{message}</p>
          {onRetry && (
            <Button onClick={onRetry} className="w-full" variant="default">
              Try Again
            </Button>
          )}
        </Card>
      </motion.div>
    </div>
  )
}
