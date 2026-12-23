import { describe, expect, it } from 'vitest'

import { buildCsp, SENTRY_INGEST } from './csp'

const directive = (csp: string, name: string) =>
  csp
    .split('; ')
    .find((part) => part.startsWith(`${name} `))
    ?.slice(name.length + 1)

describe('buildCsp', () => {
  it('locks production down to our origin, Sentry and no framing', () => {
    const csp = buildCsp({ isDev: false, siteUrl: 'https://sushiking.pt' })
    expect(directive(csp, 'default-src')).toBe("'self'")
    expect(directive(csp, 'script-src')).toBe("'self' 'unsafe-inline'")
    expect(directive(csp, 'connect-src')).toBe(`'self' ${SENTRY_INGEST}`)
    expect(directive(csp, 'frame-ancestors')).toBe("'none'")
    expect(directive(csp, 'object-src')).toBe("'none'")
    expect(csp).toContain('upgrade-insecure-requests')
  })

  it('does not upgrade requests on an http site (local and CI production builds)', () => {
    expect(buildCsp({ isDev: false, siteUrl: 'http://localhost:3000' })).not.toContain(
      'upgrade-insecure-requests',
    )
    expect(buildCsp({ isDev: false })).not.toContain('upgrade-insecure-requests')
  })

  it('allows Supabase REST and Realtime when the URL is known', () => {
    const csp = buildCsp({ isDev: false, supabaseUrl: 'https://abc.supabase.co' })
    expect(directive(csp, 'connect-src')).toBe(
      `'self' ${SENTRY_INGEST} https://abc.supabase.co wss://abc.supabase.co`,
    )
  })

  it('allows plain ws for local Supabase over http (the #19 journey)', () => {
    const csp = buildCsp({ isDev: false, supabaseUrl: 'http://127.0.0.1:54321' })
    expect(directive(csp, 'connect-src')).toBe(
      `'self' ${SENTRY_INGEST} http://127.0.0.1:54321 ws://127.0.0.1:54321`,
    )
  })

  it('adds unsafe-eval only in development', () => {
    expect(directive(buildCsp({ isDev: true }), 'script-src')).toBe(
      "'self' 'unsafe-inline' 'unsafe-eval'",
    )
    expect(buildCsp({ isDev: true })).not.toContain('upgrade-insecure-requests')
  })
})
