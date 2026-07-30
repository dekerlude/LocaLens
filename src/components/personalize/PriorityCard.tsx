'use client'

import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import clsx from 'clsx'

interface PriorityCardProps {
  factor: string
  isSelected: boolean
  isDragging?: boolean
  onSelect: () => void
  draggableId?: string
  onDragStart?: (_e: React.DragEvent<HTMLDivElement>) => void
  onDragEnd?: (_e: React.DragEvent<HTMLDivElement>) => void
  rank?: number
}

export default function PriorityCard({
  factor,
  isSelected,
  onSelect,
  draggableId,
  onDragStart,
  onDragEnd,
}: PriorityCardProps) {
  return (
    <motion.button
      draggable={isSelected}
      onDragStart={onDragStart as any}
      onDragEnd={onDragEnd as any}
      onClick={onSelect}
      data-draggable-id={draggableId}
      className={clsx(
        'w-full p-4 rounded-lg border-2 transition-all relative group text-left',
        isSelected
          ? 'border-primary bg-gradient-primary/10 shadow-lg'
          : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-primary/50 dark:hover:border-primary/50'
      )}
      whileHover={!isSelected ? { y: -2, borderColor: 'var(--color-primary)' } : undefined}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    >
      <div className="flex items-center gap-3">
        <motion.div
          className={clsx(
            'flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all',
            isSelected
              ? 'border-primary bg-gradient-primary'
              : 'border-gray-300 dark:border-gray-700 bg-transparent group-hover:border-primary/50'
          )}
          animate={{
            scale: isSelected ? 1 : 0.8,
          }}
        >
          {isSelected && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              <Check className="w-3 h-3 text-text-primary" />
            </motion.div>
          )}
        </motion.div>
        <span className="font-medium text-text-primary">{factor}</span>
      </div>
    </motion.button>
  )
}
