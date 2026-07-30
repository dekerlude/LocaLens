'use client'

import { motion } from 'framer-motion'
import { CheckCircle } from 'lucide-react'
import { Card } from '@/components/ui/card'

interface StrengthCardProps {
  factor: string
}

export default function StrengthCard({ factor }: StrengthCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ x: 4 }}
    >
      <Card className="p-4 bg-secondary border border-success/30 hover:border-success/60 hover:shadow-md transition-all">
        <div className="flex items-start gap-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, delay: 0.1 }}
          >
            <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
          </motion.div>
          <div>
            <p className="font-semibold text-success text-sm">Excellent</p>
            <p className="text-text-primary font-medium mt-0.5">{factor}</p>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
