import type { NextConfig } from 'next/dist/server/config-shared'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: false,
  },
}

export default nextConfig
