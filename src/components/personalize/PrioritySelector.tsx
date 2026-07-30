'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'
import PriorityCard from './PriorityCard'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'

const AVAILABLE_FACTORS = [
  'Safety & Crime',
  'Environment & Air Quality',
  'Public Transport',
  'Basic Amenities',
  'Schools',
  'Healthcare',
  'Affordability',
  'Nightlife',
  'Parks & Recreation',
  'Traffic & Commute',
]

interface PrioritySelectorProps {
  onPrioritiesSelected: (priorities: string[]) => void
  isLoading?: boolean
}

export default function PrioritySelector({
  onPrioritiesSelected,
  isLoading = false,
}: PrioritySelectorProps) {
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>([])
  const [draggedItem, setDraggedItem] = useState<string | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  const handleSelectPriority = (factor: string) => {
    if (selectedPriorities.includes(factor)) {
      setSelectedPriorities(selectedPriorities.filter((f) => f !== factor))
    } else if (selectedPriorities.length < 5) {
      setSelectedPriorities([...selectedPriorities, factor])
    }
  }

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, factor: string) => {
    setDraggedItem(factor)
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault()
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
    setDragOverIndex(index)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault()
    if (!draggedItem) return

    const draggedIndex = selectedPriorities.indexOf(draggedItem)
    if (draggedIndex === index) return

    const newPriorities = [...selectedPriorities]
    newPriorities.splice(draggedIndex, 1)
    newPriorities.splice(index, 0, draggedItem)
    setSelectedPriorities(newPriorities)
    setDraggedItem(null)
    setDragOverIndex(null)
  }

  const handleDragEnd = (_e?: React.DragEvent<HTMLDivElement>) => {
    setDraggedItem(null)
    setDragOverIndex(null)
  }

  const handleGenerate = () => {
    if (selectedPriorities.length === 5) {
      onPrioritiesSelected(selectedPriorities)
    }
  }

  return (
    <div className="space-y-10">
      {/* Available Factors */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-text-primary mb-2">
            Select Your Priorities
          </h2>
          <p className="text-text-secondary">
            Choose up to 5 factors that matter most to you
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <AnimatePresence>
            {AVAILABLE_FACTORS.map((factor, index) => (
              <motion.div
                key={factor}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ delay: index * 0.02 }}
              >
                <PriorityCard
                  factor={factor}
                  isSelected={selectedPriorities.includes(factor)}
                  onSelect={() => handleSelectPriority(factor)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Selected Priorities with Ranking */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-2xl font-bold text-text-primary">
              Your Ranking
            </h2>
            <motion.div
              className="inline-block px-4 py-2 rounded-full bg-gradient-primary/10 border border-primary/20"
              animate={{
                scale: selectedPriorities.length === 5 ? 1.05 : 1,
              }}
            >
              <span className="text-sm font-medium bg-gradient-primary bg-clip-text text-transparent">
                {selectedPriorities.length}/5 selected
              </span>
            </motion.div>
          </div>
          <p className="text-text-secondary text-sm">
            {selectedPriorities.length === 0
              ? 'Select 5 factors, then drag to rank them in order of importance.'
              : selectedPriorities.length < 5
                ? `Select ${5 - selectedPriorities.length} more factor${5 - selectedPriorities.length !== 1 ? 's' : ''} to continue.`
                : 'Drag to reorder your top priorities from most to least important.'}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {selectedPriorities.length > 0 ? (
            <motion.div
              className="space-y-3 bg-secondary p-6 rounded-xl border border-border"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              {selectedPriorities.map((factor, index) => (
                <motion.div
                  key={factor}
                  draggable
                  onDragStart={(e: any) => handleDragStart(e as React.DragEvent<HTMLDivElement>, factor)}
                  onDragOver={(e: any) => handleDragOver(e as React.DragEvent<HTMLDivElement>, index)}
                  onDrop={(e: any) => handleDrop(e as React.DragEvent<HTMLDivElement>, index)}
                  onDragEnd={(e: any) => handleDragEnd(e as React.DragEvent<HTMLDivElement>)}
                  className={clsx(
                    'group p-4 bg-white dark:bg-gray-800 border-2 border-white/20 dark:border-white/10 rounded-lg transition-all cursor-move hover:border-primary/50',
                    draggedItem === factor && 'opacity-50 shadow-lg scale-95',
                    dragOverIndex === index && draggedItem !== factor && 'border-primary/80 bg-primary/5'
                  )}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center gap-4">
                    <motion.div
                      className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-gradient-primary text-text-primary rounded-full font-bold text-sm"
                      animate={{
                        scale: draggedItem === factor ? 1.1 : 1,
                      }}
                    >
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                    </motion.div>
                    <span className="font-semibold text-text-primary flex-1">{factor}</span>
                    <motion.button
                      onClick={() => handleSelectPriority(factor)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-danger/10 rounded-full"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <X className="w-4 h-4 text-danger" />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              className="p-8 bg-gray-50 dark:bg-gray-900/50 rounded-lg text-center border border-gray-200 dark:border-gray-800"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <p className="text-text-tertiary">Select 5 factors from above to see them ranked here</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Generate Button */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Button
          onClick={handleGenerate}
          disabled={selectedPriorities.length !== 5 || isLoading}
          size="lg"
          className="w-full"
        >
          {isLoading ? (
            <motion.span
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              Calculating Your Score...
            </motion.span>
          ) : (
            'Continue to Personalized Score'
          )}
        </Button>
      </motion.div>
    </div>
  )
}
