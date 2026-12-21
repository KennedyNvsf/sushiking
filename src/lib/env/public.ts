import { parsePublicEnv, type PublicEnv } from './public-schema'

let cached: PublicEnv | undefined

/**
 * Public environment, validated on first use (not at import, so pages that don't need
 * Supabase still build without it). Each variable is referenced by its full name so Next.js
 * can inline it into the client bundle.
 */
export function getPublicEnv(): PublicEnv {
  cached ??= parsePublicEnv({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  })
  return cached
}
