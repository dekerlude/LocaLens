'use client'

export default function LoadingState() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Header skeleton */}
          <div className="h-8 bg-gray-200 rounded-lg w-64 animate-pulse" />
          <div className="h-4 bg-gray-100 rounded-lg w-96 animate-pulse" />

          {/* Factors skeleton */}
          <div className="space-y-3 mt-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="grid grid-cols-2 gap-3">
                {[...Array(2)].map((_, j) => (
                  <div
                    key={j}
                    className="h-16 bg-gray-100 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Button skeleton */}
          <div className="h-12 bg-gray-200 rounded-lg w-full animate-pulse mt-8" />
        </div>
      </div>
    </div>
  )
}
