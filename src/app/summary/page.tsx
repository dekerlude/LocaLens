'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import apiClient from '@/lib/api'
import { Button } from '@/components/ui/button'
import AISummaryCard from '@/components/personalize/AISummaryCard'
import ScoreBreakdown from '@/components/personalize/ScoreBreakdown'
import StrengthCard from '@/components/personalize/StrengthCard'
import TradeoffCard from '@/components/personalize/TradeoffCard'
import ErrorState from '@/components/personalize/ErrorState'
import LoadingState from '@/components/personalize/LoadingState'
import { AmbientBackground } from '@/components/common/AmbientBackground'
import { ChevronLeft, Home } from 'lucide-react'

interface SummaryData {
  summary: string
}

function SummaryContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [summary, setSummary] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>('')

  const neighborhoodId = searchParams.get('neighborhoodId')
  const priorities = searchParams.get('priorities')?.split(',') || []
  const personalizedScore = parseFloat(searchParams.get('personalizedScore') || '0')
  const factorBreakdown = searchParams.get('factorBreakdown')
    ? JSON.parse(searchParams.get('factorBreakdown')!)
    : {}

  const strongestFactors = Object.entries(factorBreakdown)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 3)
    .map(([key]) => key)

  const weakestFactors = Object.entries(factorBreakdown)
    .sort(([, a], [, b]) => (a as number) - (b as number))
    .slice(0, 3)
    .map(([key]) => key)

  useEffect(() => {
    if (!neighborhoodId || !priorities.length) {
      setError('Missing data. Please complete the personalization flow.')
      setIsLoading(false)
      return
    }

    const fetchSummary = async () => {
      setIsLoading(true)
      setError('')

      try {
        const response = await apiClient.post<SummaryData>('/summary', {
          neighborhood_id: parseInt(neighborhoodId),
          priorities,
          personalizedScore,
          factorBreakdown,
        })

        setSummary(response.data.summary)
      } catch (err: any) {
        console.error('Failed to fetch summary:', err)
        setError(
          err.response?.data?.detail ||
            'Failed to generate AI summary. Please try again.'
        )
      } finally {
        setIsLoading(false)
      }
    }

    fetchSummary()
  }, [neighborhoodId, priorities, personalizedScore, factorBreakdown])

  if (error && !summary) {
    return (
      <ErrorState
        message={error}
        onRetry={() => router.back()}
      />
    )
  }

  if (isLoading && !summary) {
    return <LoadingState />
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary via-secondary to-tertiary relative overflow-hidden">
      <AmbientBackground />

      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Navigation */}
        <motion.div
          className="mb-8 flex items-center justify-between"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button
            onClick={() => router.back()}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </Button>
          <Button
            onClick={() => router.push('/app')}
            variant="ghost"
            size="sm"
            className="gap-2"
          >
            <Home className="w-4 h-4" />
            Home
          </Button>
        </motion.div>

        <div className="max-w-3xl mx-auto space-y-8">
          {/* Header */}
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl font-bold text-text-primary mb-3">
              Your Personalized Analysis
            </h1>
            <p className="text-text-secondary text-lg">
              Here&apos;s how this neighborhood aligns with your priorities
            </p>
          </motion.div>

          {/* Score Display */}
          <ScoreBreakdown
            personalizedScore={personalizedScore}
            priorities={priorities}
          />

          {/* Strengths */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-text-primary mb-6">
              Neighborhood Strengths
            </h2>
            <div className="space-y-3">
              {strongestFactors.map((factor) => (
                <StrengthCard key={factor} factor={factor} />
              ))}
            </div>
          </motion.div>

          {/* Trade-offs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h2 className="text-2xl font-bold text-text-primary mb-6">
              Areas to Consider
            </h2>
            <div className="space-y-3">
              {weakestFactors.map((factor) => (
                <TradeoffCard key={factor} factor={factor} />
              ))}
            </div>
          </motion.div>

          {/* AI Insight */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <AISummaryCard summary={summary} isLoading={isLoading} error={error} />
          </motion.div>

          {/* CTA */}
          <motion.div
            className="flex gap-3 pt-8 border-t border-gray-200 dark:border-gray-800"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Button
              onClick={() => router.push('/app')}
              variant="outline"
              className="flex-1"
            >
              Search Another
            </Button>
            <Button
              onClick={() => router.push('/app')}
              className="flex-1"
            >
              Explore More
            </Button>
          </motion.div>
        </div>
      </div>
    </main>
  )
}

export default function Summary() {
  return (
    <Suspense fallback={<LoadingState />}>
      <SummaryContent />
    </Suspense>
  )
}
