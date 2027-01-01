import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sharp tidak jalan di Workers; gambar pratinjau di sana memakai layanan Images (lihat src/lib/cardImage.ts)
  ...(process.env.UNTUK_CLOUDFLARE || process.env.WORKERS_CI ? { turbopack: { resolveAlias: { sharp: './src/lib/tanpaSharp.ts' } } } : {}),
  // Dipakai scripts/dev-test.mjs; build biasa tetap di .next
  distDir: process.env.NEXT_DIST_DIR || '.next',
  ...(process.env.NEXT_DIST_DIR ? { agentRules: false } : {}),
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
