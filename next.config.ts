import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: { root: __dirname },
  async redirects() {
    return [{ source: '/roteiro/novo', destination: '/itineraries/new', permanent: true }]
  },
}

export default nextConfig
