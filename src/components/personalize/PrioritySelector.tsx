'use client'

import { useState } from 'react'
import clsx from 'clsx'
import PriorityCard from './PriorityCard'
import { Button } from '@/components/ui/button'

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
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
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

  const handleDragEnd = () => {
    setDraggedItem(null)
    setDragOverIndex(null)
  }

  const handleGenerate = () => {
    if (selectedPriorities.length === 5) {
      onPrioritiesSelected(selectedPriorities)
    }
  }

  return (
    <div className="space-y-8">
      {/* Available Factors */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Available Factors
          </h2>
          <p className="text-sm text-gray-600">
            Select your top 5 priorities. You can choose any factors that matter to you.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {AVAILABLE_FACTORS.map((factor) => (
            <PriorityCard
              key={factor}
              factor={factor}
              isSelected={selectedPriorities.includes(factor)}
              onSelect={() => handleSelectPriority(factor)}
            />
          ))}
        </div>
      </div>

      {/* Selected Priorities with Ranking */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Your Top 5 Priorities
            <span className="text-sm font-normal text-gray-600 ml-2">
              ({selectedPriorities.length}/5)
            </span>
          </h2>
          <p className="text-sm text-gray-600">
            {selectedPriorities.length === 0
              ? 'Select 5 factors above, then drag to rank them.'
              : selectedPriorities.length < 5
                ? `Select ${5 - selectedPriorities.length} more factor${
                    5 - selectedPriorities.length !== 1 ? 's' : ''
                  }, then drag to rank them.`
                : 'Drag items to reorder your priorities.'}
          </p>
        </div>

        {selectedPriorities.length > 0 ? (
          <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
            {selectedPriorities.map((factor, index) => (
              <div
                key={factor}
                draggable
                onDragStart={(e) => handleDragStart(e, factor)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={clsx(
                  'p-3 bg-white border-2 rounded-lg transition-all cursor-move',
                  draggedItem === factor && 'opacity-50',
                  dragOverIndex === index && draggedItem !== factor && 'border-blue-400'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-full font-bold text-sm">
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                  </div>
                  <span className="font-medium text-gray-900">{factor}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-500">
            Select 5 factors to see them here
          </div>
        )}
      </div>

      {/* Generate Button */}
      <Button
        onClick={handleGenerate}
        disabled={selectedPriorities.length !== 5 || isLoading}
        className="w-full"
      >
        {isLoading ? 'Generating Score...' : 'Generate Personalized Score'}
      </Button>
    </div>
  )
}
