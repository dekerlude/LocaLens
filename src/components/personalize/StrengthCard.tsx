'use client'

interface StrengthCardProps {
  factor: string
}

export default function StrengthCard({ factor }: StrengthCardProps) {
  return (
    <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
      <span className="flex-shrink-0 text-xl">✓</span>
      <div>
        <p className="font-medium text-gray-900">Excellent {factor}</p>
      </div>
    </div>
  )
}
