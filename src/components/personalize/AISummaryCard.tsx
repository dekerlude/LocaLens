'use client'

import { Sparkles, AlertCircle } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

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
      <div className="h-full animate-fade-in">
        <Card className="h-full p-10 bg-bg-primary border border-border shadow-sm flex flex-col rounded-[2.5rem]">
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="w-5 h-5 text-text-quaternary animate-pulse" />
            <h3 className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-[#01472e]/60">Generating Blueprint...</h3>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-3 w-full bg-[#ccd5ae]/40" />
            <Skeleton className="h-3 w-5/6 bg-[#ccd5ae]/40" />
            <Skeleton className="h-3 w-4/6 bg-[#ccd5ae]/40" />
          </div>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="animate-fade-in">
        <Card className="p-10 bg-secondary/50 border border-danger/10 rounded-[2.5rem]">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-danger flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-sans font-bold uppercase tracking-[0.2em] text-danger mb-3">Unable to Generate Insight</h3>
              <p className="text-text-secondary text-sm leading-relaxed">{error}</p>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="h-full animate-fade-in">
      <Card className="h-full p-10 bg-[#e9edc9] border border-[#01472e]/10 shadow-sm flex flex-col rounded-[2.5rem] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#ccd5ae]/30 rounded-full blur-xl pointer-events-none" />
        <div className="flex items-center gap-3 mb-6 relative z-10">
          <Sparkles className="w-5 h-5 text-text-primary" />
          <h3 className="text-xs font-sans font-bold uppercase tracking-[0.25em] text-[#01472e]">
            Narrative Assessment
          </h3>
        </div>
        <div className="flex-1 relative z-10">
          <p className="text-[#01472e] leading-relaxed text-sm font-medium font-sans whitespace-pre-line">
            {summary}
          </p>
        </div>
      </Card>
    </div>
  )
}
