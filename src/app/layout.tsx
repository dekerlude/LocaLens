import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'LocalLens - AI-Powered Neighborhood Score',
  description: 'Get personalized neighborhood scores to help you choose the right place to live.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
