/**
 * Content-Security-Policy (brief §8). Static, without nonces: a nonce would make every page render
 * dynamically, and CLAUDE.md requires Home, /precos, /contactos and /cardapio to stay static. So
 * inline scripts are allowed (Next.js bootstraps with inline scripts); everything else is locked to
 * our origin plus the two services the browser talks to: Supabase (REST + Realtime) and Sentry.
 */
type CspInput = {
  isDev: boolean
  /** NEXT_PUBLIC_SUPABASE_URL, when known at build time. */
  supabaseUrl?: string | undefined
  /**
   * NEXT_PUBLIC_SITE_URL. upgrade-insecure-requests is sent only when the site is served over
   * https (Vercel). A local or CI production build runs on http://localhost, where WebKit would
   * upgrade every asset request to https and load none of them.
   */
  siteUrl?: string | undefined
}

/** Sentry's EU ingest (the nortbrand organisation stores data in the EU region). */
export const SENTRY_INGEST = 'https://*.ingest.de.sentry.io'

export function buildCsp({ isDev, supabaseUrl, siteUrl }: CspInput): string {
  const connect = ["'self'", SENTRY_INGEST]
  if (supabaseUrl) {
    const { origin, host, protocol } = new URL(supabaseUrl)
    // Realtime's socket: wss for the hosted project, ws for local Supabase over http (#19 journey).
    connect.push(origin, `${protocol === 'http:' ? 'ws' : 'wss'}://${host}`)
  }

  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    // 'unsafe-eval' only in development (React Refresh).
    'script-src': ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:'],
    'font-src': ["'self'"],
    'media-src': ["'self'"],
    'connect-src': connect,
    'worker-src': ["'self'", 'blob:'],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  }

  const policy = Object.entries(directives).map(([name, values]) => `${name} ${values.join(' ')}`)
  if (!isDev && siteUrl?.startsWith('https://')) policy.push('upgrade-insecure-requests')
  return policy.join('; ')
}
