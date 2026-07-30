'use client'

import { motion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'
import { Card } from '@/components/ui/card'

interface TradeoffCardProps {
  factor: string
}

export default function TradeoffCard({ factor }: TradeoffCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ x: 4 }}
    >
      <Card className="p-4 bg-secondary border border-warning/30 hover:border-warning/60 hover:shadow-md transition-all">
        <div className="flex items-start gap-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, delay: 0.1 }}
          >
            <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
          </motion.div>
          <div>
            <p className="font-semibold text-warning text-sm">Trade-off</p>
            <p className="text-text-primary font-medium mt-0.5">{factor}</p>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
