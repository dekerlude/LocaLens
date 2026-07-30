'use client'

import clsx from 'clsx'

interface RankingBadgeProps {
  rank: number
  size?: 'sm' | 'md' | 'lg'
}

const MEDALS = {
  1: '🥇',
  2: '🥈',
  3: '🥉',
}

export default function RankingBadge({ rank, size = 'md' }: RankingBadgeProps) {
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
  }

  const medal = MEDALS[rank as keyof typeof MEDALS]

  if (medal) {
    return <span className={clsx(sizeClasses[size], 'flex items-center justify-center')}>{medal}</span>
  }

  return (
    <div
      className={clsx(
        sizeClasses[size],
        'flex items-center justify-center bg-primary text-text-primary rounded-full font-bold'
      )}
    >
      {rank}
    </div>
  )
}
