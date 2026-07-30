'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import ScoreBreakdown from '@/components/personalize/ScoreBreakdown'
import StrengthCard from '@/components/personalize/StrengthCard'
import TradeoffCard from '@/components/personalize/TradeoffCard'
import AISummaryCard from '@/components/personalize/AISummaryCard'

interface PersonalizationResult {
  personalizedScore: number
  factorBreakdown: Record<string, number>
  strongestFactors: string[]
  weakestFactors: string[]
}

export default function Summary() {
  const router = useRouter()
  const [data, setData] = useState<{
    result: PersonalizationResult
    priorities: string[]
    aiSummary: string
  } | null>(null)

  useEffect(() => {
    const stored = sessionStorage.getItem('personalizeResult')
    if (stored) {
      setData(JSON.parse(stored))
    }
  }, [])

  if (!data) {
    return (
      <main className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Data Available</h1>
          <p className="text-gray-600 mb-6">
            Please personalize a neighborhood score first.
          </p>
          <Button onClick={() => router.push('/app')}>
            Search Neighborhoods
          </Button>
        </div>
      </main>
    )
  }

  const { result, priorities, aiSummary } = data

  return (
    <main className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Your Neighborhood Score
            </h1>
            <p className="text-gray-600">
              Here&apos;s your personalized neighborhood analysis based on your priorities.
            </p>
          </div>

          <div className="space-y-8">
            <ScoreBreakdown
              personalizedScore={result.personalizedScore}
              priorities={priorities}
            />

            <AISummaryCard
              summary={aiSummary}
              isLoading={false}
              error=""
            />

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Strengths</h3>
              <div className="space-y-2">
                {result.strongestFactors.map((factor) => (
                  <StrengthCard key={factor} factor={factor} />
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Trade-offs to Consider
              </h3>
              <div className="space-y-2">
                {result.weakestFactors.map((factor) => (
                  <TradeoffCard key={factor} factor={factor} />
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => router.push('/personalize')}
                variant="outline"
                className="flex-1"
              >
                Try Different Priorities
              </Button>
              <Button
                onClick={() => router.push('/app')}
                className="flex-1"
              >
                Search Another Neighborhood
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
