import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  trailingSlash: false,
  // The dev tools bubble sits bottom-left, exactly where the sticky mobile
  // contact bar lives. Keep it in the corner of the screen instead.
  devIndicators: false,
  // Photographs are served at quality 88 (next/image default of 75 softens fine
  // detail such as flowers, fabric and chandelier sparkle).
  images: {
    qualities: [88, 90],
  },
  outputFileTracingIncludes: {
    '/*': [
      './data-store/settings/*.json',
      './data-store/pages/*.json',
      './data-store/content/*.json',
      './data-store/gallery/*.json',
      './data-store/blogs/*.json',
      './data-store/seo/*.json',
    ],
  },
  outputFileTracingExcludes: {
    '/*': [
      './data-store/admin/**/*',
      './data-store/analytics/**/*',
      './data-store/backups/**/*',
      './data-store/enquiries/**/*',
      './data-store/media/**/*',
      './data-store/system/**/*',
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
        ],
      },
      {
        // Admin, API and the enquiry confirmation page must never rank.
        source: '/(admin|api|thank-you)/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        // The root thank-you URL has no trailing segment; keep the header
        // explicit even if a future proxy rewrite changes the route shape.
        source: '/thank-you',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        // Static venue photography is content-addressed by filename.
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;