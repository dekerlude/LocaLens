'use client'

import clsx from 'clsx'

interface PriorityCardProps {
  factor: string
  isSelected: boolean
  isDragging?: boolean
  onSelect: () => void
  draggableId?: string
  onDragStart?: (_e?: React.DragEvent<HTMLDivElement>) => void
  onDragEnd?: (_e?: React.DragEvent<HTMLDivElement>) => void
  rank?: number
}

export default function PriorityCard({
  factor,
  isSelected,
  isDragging = false,
  onSelect,
  draggableId,
  onDragStart,
  onDragEnd,
  rank,
}: PriorityCardProps) {
  return (
    <div
      draggable={isSelected}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={clsx(
        'p-4 border-2 rounded-lg transition-all cursor-pointer',
        isSelected
          ? 'border-blue-600 bg-blue-50 shadow-md'
          : 'border-gray-200 bg-white hover:border-gray-300',
        isDragging && 'opacity-50 shadow-lg'
      )}
      onClick={onSelect}
      data-draggable-id={draggableId}
    >
      <div className="flex items-center gap-3">
        {rank !== undefined && (
          <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-full font-bold text-sm">
            {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank}
          </div>
        )}
        <span className="font-medium text-gray-900">{factor}</span>
      </div>
    </div>
  )
}
