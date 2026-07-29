'use client'

interface ScoreBreakdownProps {
  personalizedScore: number
  priorities: string[]
}

export default function ScoreBreakdown({
  personalizedScore,
  priorities,
}: ScoreBreakdownProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 70) return 'text-blue-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-orange-600'
  }

  const getScoreBackground = (score: number) => {
    if (score >= 80) return 'bg-green-50'
    if (score >= 70) return 'bg-blue-50'
    if (score >= 60) return 'bg-yellow-50'
    return 'bg-orange-50'
  }

  return (
    <div className="space-y-6">
      {/* Score Display */}
      <div className={`p-6 rounded-lg ${getScoreBackground(personalizedScore)}`}>
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-2">Personalized Neighborhood Score</p>
          <div className={`text-5xl font-bold ${getScoreColor(personalizedScore)} mb-2`}>
            {personalizedScore.toFixed(0)}
          </div>
          <p className="text-gray-600">
            out of 100 • Based on your top 5 priorities
          </p>
        </div>
      </div>

      {/* Your Priorities */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Your Priorities</h3>
        <div className="space-y-2">
          {priorities.map((priority, index) => (
            <div
              key={priority}
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-full font-bold text-sm">
                {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
              </div>
              <span className="font-medium text-gray-900">{priority}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
