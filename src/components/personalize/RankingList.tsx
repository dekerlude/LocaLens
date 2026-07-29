'use client'

import RankingBadge from './RankingBadge'

interface RankingListProps {
  items: string[]
}

export default function RankingList({ items }: RankingListProps) {
  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div
          key={item}
          className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg"
        >
          <RankingBadge rank={index + 1} />
          <span className="font-medium text-gray-900">{item}</span>
        </div>
      ))}
    </div>
  )
}
