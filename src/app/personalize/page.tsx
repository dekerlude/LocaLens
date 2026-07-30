'use client'

import { Suspense } from 'react'
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import PrioritySelector from '@/components/personalize/PrioritySelector'
import ScoreBreakdown from '@/components/personalize/ScoreBreakdown'
import StrengthCard from '@/components/personalize/StrengthCard'
import TradeoffCard from '@/components/personalize/TradeoffCard'
import AISummaryCard from '@/components/personalize/AISummaryCard'
import ErrorState from '@/components/personalize/ErrorState'
import LoadingState from '@/components/personalize/LoadingState'
import { Button } from '@/components/ui/button'
import apiClient from '@/lib/api'

type PersonalizationStep = 'select' | 'results' | 'summary'

interface PersonalizationResult {
  personalizedScore: number
  factorBreakdown: Record<string, number>
  strongestFactors: string[]
  weakestFactors: string[]
}

function PersonalizeContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const neighborhoodId = searchParams.get('neighborhoodId')

  const [step, setStep] = useState<PersonalizationStep>('select')
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>([])
  const [result, setResult] = useState<PersonalizationResult | null>(null)
  const [aiSummary, setAiSummary] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [isGeneratingInsight, setIsGeneratingInsight] = useState(false)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    if (!neighborhoodId) {
      setError('No neighborhood selected')
    }
  }, [neighborhoodId])

  const handlePrioritiesSelected = async (priorities: string[]) => {
    setSelectedPriorities(priorities)
    setIsLoading(true)
    setError('')

    try {
      const response = await apiClient.post('/personalize', {
        neighborhood_id: parseInt(neighborhoodId!),
        priorities,
      })

      setResult(response.data)
      setStep('results')

      // Generate AI insight
      await generateAISummary(priorities, response.data)
    } catch (err: any) {
      console.error('Personalize API error:', {
        status: err.response?.status,
        detail: err.response?.data?.detail,
        message: err.message,
      })
      setError(
        err.response?.data?.detail ||
          'Failed to calculate personalized score. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const generateAISummary = async (
    priorities: string[],
    result: PersonalizationResult
  ) => {
    setIsGeneratingInsight(true)

    try {
      const response = await apiClient.post('/summary', {
        neighborhood_id: parseInt(neighborhoodId!),
        priorities,
        personalizedScore: result.personalizedScore,
        factorBreakdown: result.factorBreakdown,
      })

      setAiSummary(response.data.summary)
      setStep('summary')
    } catch (err: any) {
      console.error('Failed to generate AI summary:', err)
      setStep('summary')
      setAiSummary('Unable to generate AI insight at this time.')
    } finally {
      setIsGeneratingInsight(false)
    }
  }

  const handleReset = () => {
    setSelectedPriorities([])
    setResult(null)
    setAiSummary('')
    setError('')
    setStep('select')
  }

  if (!neighborhoodId) {
    return (
      <ErrorState
        message="No neighborhood selected. Please go back and select a neighborhood."
        onRetry={() => router.back()}
      />
    )
  }

  if (error && step === 'select') {
    return <ErrorState message={error} onRetry={() => window.location.reload()} />
  }

  if (isLoading) {
    return <LoadingState />
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary via-secondary to-tertiary relative overflow-hidden">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto relative z-10">
          {/* Header */}
          <div className="mb-12 text-center">
            <h1 className="text-4xl font-bold text-text-primary mb-3">
              What Matters to You?
            </h1>
            <p className="text-lg text-text-secondary max-w-xl mx-auto">
              Tell us your top 5 priorities, and we&apos;ll personalize the neighborhood score based on what matters most to your lifestyle.
            </p>
          </div>

          {/* Step: Select Priorities */}
          {step === 'select' && (
            <PrioritySelector
              onPrioritiesSelected={handlePrioritiesSelected}
              isLoading={isLoading}
            />
          )}

          {/* Step: Show Results */}
          {step === 'results' && result && (
            <div className="space-y-8">
              <ScoreBreakdown
                personalizedScore={result.personalizedScore}
                priorities={selectedPriorities}
              />

              <div>
                <h3 className="text-2xl font-bold text-text-primary mb-6">Neighborhood Strengths</h3>
                <div className="space-y-3">
                  {result.strongestFactors.map((factor) => (
                    <StrengthCard key={factor} factor={factor} />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-text-primary mb-6">
                  Areas to Consider
                </h3>
                <div className="space-y-3">
                  {result.weakestFactors.map((factor) => (
                    <TradeoffCard key={factor} factor={factor} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step: Show AI Summary */}
          {step === 'summary' && result && (
            <div className="space-y-8">
              <ScoreBreakdown
                personalizedScore={result.personalizedScore}
                priorities={selectedPriorities}
              />

              <div>
                <h3 className="text-2xl font-bold text-text-primary mb-6">Neighborhood Strengths</h3>
                <div className="space-y-3">
                  {result.strongestFactors.map((factor) => (
                    <StrengthCard key={factor} factor={factor} />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-text-primary mb-6">
                  Areas to Consider
                </h3>
                <div className="space-y-3">
                  {result.weakestFactors.map((factor) => (
                    <TradeoffCard key={factor} factor={factor} />
                  ))}
                </div>
              </div>

              <AISummaryCard
                summary={aiSummary}
                isLoading={isGeneratingInsight}
                error={error}
              />

              <div className="flex gap-3 pt-6 border-t border-gray-200 dark:border-gray-800">
                <Button onClick={handleReset} variant="outline" className="flex-1">
                  Adjust Priorities
                </Button>
                <Button
                  onClick={() => {
                    const params = new URLSearchParams({
                      neighborhoodId: neighborhoodId!,
                      priorities: selectedPriorities.join(','),
                      personalizedScore: result.personalizedScore.toString(),
                      factorBreakdown: JSON.stringify(result.factorBreakdown),
                    });
                    router.push(`/summary?${params.toString()}`);
                  }}
                  className="flex-1"
                >
                  Full Analysis
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default function Personalize() {
  return (
    <Suspense fallback={<LoadingState />}>
      <PersonalizeContent />
    </Suspense>
  )
}
