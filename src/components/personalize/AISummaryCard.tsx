'use client'

interface AISummaryCardProps {
  summary: string
  isLoading?: boolean
  error?: string
}

export default function AISummaryCard({
  summary,
  isLoading = false,
  error,
}: AISummaryCardProps) {
  if (isLoading) {
    return (
      <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex-shrink-0">
            <div className="animate-spin h-5 w-5 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Generating AI Insight...</h3>
        </div>
        <div className="h-20 bg-white rounded animate-pulse" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 rounded-lg border border-red-200">
        <h3 className="text-lg font-semibold text-red-900 mb-2">Unable to Generate Insight</h3>
        <p className="text-red-700">{error}</p>
      </div>
    )
  }

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
      <div className="flex items-start gap-3 mb-4">
        <span className="flex-shrink-0 text-2xl">✨</span>
        <h3 className="text-lg font-semibold text-gray-900">AI Insight</h3>
      </div>
      <p className="text-gray-700 leading-relaxed">{summary}</p>
    </div>
  )
}
