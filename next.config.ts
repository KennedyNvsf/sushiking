import { withSentryConfig } from '@sentry/nextjs/config'
import type { NextConfig } from 'next'

import { buildCsp } from './src/lib/security/csp'

// Security headers (brief §8). The CSP is static so pages stay prerendered: see src/lib/security/csp.ts.
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: buildCsp({
      isDev: process.env.NODE_ENV === 'development',
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
    }),
  },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig: NextConfig = {
  // Next 16.5 template default; both become the only behaviour in the next major.
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactStrictMode: true,
  // CLAUDE.md (Images): AVIF first, WebP for browsers without it (the default is WebP only).
  images: { formats: ['image/avif', 'image/webp'] },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  headers() {
    return Promise.resolve([{ source: '/:path*', headers: securityHeaders }])
  },
}

/**
 * Sentry build step: uploads source maps when SENTRY_AUTH_TOKEN is set (Vercel builds only) and then
 * deletes them, so they are never served. No token (local, CI): nothing is uploaded.
 */
export default withSentryConfig(nextConfig, {
  org: 'nortbrand',
  project: 'sushiking',
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  telemetry: false,
})
