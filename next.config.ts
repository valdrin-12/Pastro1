import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable standalone output për Docker
  output: 'standalone',
  
  // Disable ESLint during builds (for Docker)
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  // Disable TypeScript errors during builds (for Docker)
  typescript: {
    ignoreBuildErrors: true,
  },
  
  // Images configuration
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
