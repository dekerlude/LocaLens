'use client'

import React, { Suspense, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import apiClient from '@/lib/api'
import { NeighborhoodResponse } from '@/types/api'
import { Button } from '@/components/ui/button'
import AISummaryCard from '@/components/personalize/AISummaryCard'
import ScoreBreakdown from '@/components/personalize/ScoreBreakdown'
import StrengthCard from '@/components/personalize/StrengthCard'
import TradeoffCard from '@/components/personalize/TradeoffCard'
import ErrorState from '@/components/personalize/ErrorState'
import LoadingState from '@/components/personalize/LoadingState'
import { SingleNeighborhoodMap } from '@/components/maps/SingleNeighborhoodMap'
import { ChevronLeft, Map } from 'lucide-react'

interface SummaryData {
  summary: string
}

function SummaryContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [summary, setSummary] = useState<string>('')
  const [neighborhood, setNeighborhood] = useState<NeighborhoodResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>('')

  const neighborhoodId = searchParams.get('neighborhoodId')
  const rawPriorities = searchParams.get('priorities')
  const rawScore = searchParams.get('personalizedScore')
  const rawBreakdown = searchParams.get('factorBreakdown')

  const priorities = React.useMemo(() => {
    if (!rawPriorities) return []
    try {
      const decoded = decodeURIComponent(rawPriorities)
      return decoded.split(',').map((p) => p.trim()).filter(Boolean)
    } catch {
      return rawPriorities.split(',').map((p) => p.trim()).filter(Boolean)
    }
  }, [rawPriorities])

  const personalizedScore = React.useMemo(() => {
    return parseFloat(rawScore || '0')
  }, [rawScore])

  const factorBreakdown = React.useMemo(() => {
    if (!rawBreakdown) return {}
    try {
      return JSON.parse(decodeURIComponent(rawBreakdown))
    } catch {
      try {
        return JSON.parse(rawBreakdown)
      } catch {
        return {}
      }
    }
  }, [rawBreakdown])

  const strongestFactors = Object.entries(factorBreakdown)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 3)
    .map(([key]) => key)

  const weakestFactors = Object.entries(factorBreakdown)
    .sort(([, a], [, b]) => (a as number) - (b as number))
    .slice(0, 3)
    .map(([key]) => key)

  const prioritiesKey = priorities.join(',')
  const breakdownKey = JSON.stringify(factorBreakdown)

  useEffect(() => {
    if (!neighborhoodId || !priorities.length) {
      setError('Missing data. Please complete the personalization flow.')
      setIsLoading(false)
      return
    }

    const fetchData = async () => {
      setIsLoading(true)
      setError('')

      try {
        const [summaryRes, neighborhoodRes] = await Promise.all([
          apiClient.post<SummaryData>('/summary', {
            neighborhood_id: isNaN(Number(neighborhoodId)) ? neighborhoodId! : parseInt(neighborhoodId!),
            priorities,
            personalizedScore,
            factorBreakdown,
          }),
          apiClient.get<NeighborhoodResponse>(`/api/maps/neighborhood/${neighborhoodId}`).catch(() => null)
        ]);

        setSummary(summaryRes.data.summary)
        if (neighborhoodRes?.data) {
          setNeighborhood(neighborhoodRes.data)
        }
      } catch (err: any) {
        console.error('Failed to fetch summary data:', err)
        setError(
          err.response?.data?.detail ||
            'Failed to generate AI summary. Please try again.'
        )
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [neighborhoodId, prioritiesKey, personalizedScore, breakdownKey])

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
    <main className="min-h-screen bg-bg-primary relative overflow-hidden">
      <div className="container mx-auto px-4 py-12 relative z-10 animate-fade-in">
        {/* Navigation */}
        <div
          className="mb-8 flex items-center gap-4"
        >
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
        </div>

        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="mb-12 border-b border-[#01472e]/10 pb-8">
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#01472e] mb-4 block">
              Assessment Matrix
            </span>
            <h1 className="text-5xl sm:text-7xl md:text-8xl font-display uppercase leading-none text-[#01472e] mb-4">
              Neighborhood Analysis
            </h1>
            <p className="text-[#01472e]/60 text-sm font-sans font-medium">
              Personalized insights and trade-offs parsed according to your selected priorities.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Top Left: Score (spans 4 cols) */}
            <div className="lg:col-span-4 flex flex-col">
              <ScoreBreakdown
                personalizedScore={personalizedScore}
                priorities={priorities}
              />
            </div>

            {/* Top Right: AI Summary (spans 8 cols) */}
            <div className="lg:col-span-8 flex flex-col">
              <AISummaryCard summary={summary} isLoading={isLoading} error={error} />
            </div>

            {/* Bottom Left: Strengths (spans 6 cols) */}
            <div className="lg:col-span-6 bg-[#fefae0] border border-[#01472e]/10 rounded-[2.5rem] p-8 shadow-sm">
              <h2 className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-[#01472e] mb-6">
                Strengths
              </h2>
              <div className="space-y-3">
                {strongestFactors.map((factor) => (
                  <StrengthCard key={factor} factor={factor} />
                ))}
              </div>
            </div>

            {/* Bottom Right: Trade-offs (spans 6 cols) */}
            <div className="lg:col-span-6 bg-[#fefae0] border border-[#01472e]/10 rounded-[2.5rem] p-8 shadow-sm">
              <h2 className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-[#01472e] mb-6">
                Areas to Consider
              </h2>
              <div className="space-y-3">
                {weakestFactors.map((factor) => (
                  <TradeoffCard key={factor} factor={factor} />
                ))}
              </div>
            </div>

            {/* Interactive Map (spans 12 cols) */}
            {neighborhood && (
              <div className="lg:col-span-12 bg-[#fefae0] border border-[#01472e]/10 rounded-[2.5rem] p-8 shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                  <Map className="w-5 h-5 text-[#01472e]" />
                  <h2 className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-[#01472e]">
                    Location Blueprint — {neighborhood.name} ({neighborhood.city})
                  </h2>
                </div>
                <SingleNeighborhoodMap neighborhood={neighborhood} heightClassName="h-[400px]" />
              </div>
            )}
          </div>

          {/* CTA */}
          <div className="flex justify-end gap-3 pt-8 mt-4">
            <Button
              onClick={() => router.push('/app')}
              variant="outline"
              size="sm"
            >
              Search Another
            </Button>
            <Button
              onClick={() => router.push(neighborhoodId ? `/app/neighborhood/${neighborhoodId}` : '/app')}
              size="sm"
            >
              View Full Profile
            </Button>
          </div>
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
