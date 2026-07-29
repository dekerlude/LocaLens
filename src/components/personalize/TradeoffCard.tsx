'use client'

interface TradeoffCardProps {
  factor: string
}

export default function TradeoffCard({ factor }: TradeoffCardProps) {
  return (
    <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
      <span className="flex-shrink-0 text-xl">⚠</span>
      <div>
        <p className="font-medium text-gray-900">Moderate {factor}</p>
      </div>
    </div>
  )
}
