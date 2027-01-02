import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sharp tidak jalan di Workers; gambar pratinjau di sana memakai layanan Images (lihat src/lib/cardImage.ts)
  ...(process.env.UNTUK_CLOUDFLARE || process.env.WORKERS_CI ? { turbopack: { resolveAlias: { sharp: './src/lib/tanpaSharp.ts' } } } : {}),
  // Dipakai scripts/dev-test.mjs; build biasa tetap di .next
  distDir: process.env.NEXT_DIST_DIR || '.next',
  ...(process.env.NEXT_DIST_DIR ? { agentRules: false, experimental: { agentUpgrade: false } } : {}),
  redirects: async () => [
    { source: '/:path*', has: [{ type: 'host', value: 'www.ourpromise.id' }], destination: 'https://ourpromise.id/:path*', permanent: true },
  ],
  // Di Cloudflare berkas ini tidak lewat Next; aturannya ada di public/_headers
  headers: async () => [
    { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
    { source: '/images/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
  ],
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
