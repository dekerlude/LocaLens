'use client'

import { Skeleton } from '@/components/ui/skeleton'

export default function LoadingState() {
  return (
    <div className="min-h-screen bg-bg-primary relative overflow-hidden animate-fade-in">
      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Header skeleton */}
          <div className="space-y-4 animate-pulse">
            <Skeleton className="h-10 w-3/4 mx-auto" />
            <Skeleton className="h-5 w-full max-w-xl mx-auto" />
          </div>

          {/* Factors skeleton */}
          <div className="space-y-3 mt-12">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-slide-up" style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}>
                <Skeleton className="h-14 w-full" />
              </div>
            ))}
          </div>

          {/* Button skeleton */}
          <div className="animate-slide-up" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
            <Skeleton className="h-12 w-full mt-8" />
          </div>
        </div>
      </div>
    </div>
  )
}
