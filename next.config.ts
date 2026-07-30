import type { NextConfig } from 'next'
1
const nextConfig: NextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    unoptimized: false,
  },
}

export default nextConfig
