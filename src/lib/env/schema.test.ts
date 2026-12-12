import { describe, expect, it } from 'vitest'

import { findPublicSecretNames, parsePublicEnv, parseServerEnv } from './schema'

const validPublic = {
  NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'public-anon-key',
  NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
}

describe('parsePublicEnv', () => {
  it('accepts a complete public environment', () => {
    expect(parsePublicEnv(validPublic)).toEqual({
      ...validPublic,
      NEXT_PUBLIC_SENTRY_DSN: undefined,
    })
  })

  it('treats empty values from .env.example as missing', () => {
    expect(() => parsePublicEnv({ ...validPublic, NEXT_PUBLIC_SUPABASE_ANON_KEY: '' })).toThrow(
      /NEXT_PUBLIC_SUPABASE_ANON_KEY/,
    )
  })

  it('allows the optional Sentry DSN to be empty', () => {
    expect(
      parsePublicEnv({ ...validPublic, NEXT_PUBLIC_SENTRY_DSN: '' }).NEXT_PUBLIC_SENTRY_DSN,
    ).toBe(undefined)
  })

  it('rejects a malformed URL', () => {
    expect(() => parsePublicEnv({ ...validPublic, NEXT_PUBLIC_SITE_URL: 'not a url' })).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    )
  })
})

describe('parseServerEnv', () => {
  it('requires the service-role key', () => {
    expect(() => parseServerEnv({})).toThrow(/SUPABASE_SERVICE_ROLE_KEY/)
  })

  it('refuses a secret exposed with the NEXT_PUBLIC_ prefix', () => {
    expect(() =>
      parseServerEnv({
        SUPABASE_SERVICE_ROLE_KEY: 'server-key',
        NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: 'server-key',
      }),
    ).toThrow(/NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY/)
  })
})

describe('findPublicSecretNames', () => {
  it('flags only public names that look like secrets', () => {
    expect(
      findPublicSecretNames([
        'NEXT_PUBLIC_SUPABASE_ANON_KEY',
        'NEXT_PUBLIC_SENTRY_DSN',
        'NEXT_PUBLIC_SECRET_THING',
        'SUPABASE_SERVICE_ROLE_KEY',
      ]),
    ).toEqual(['NEXT_PUBLIC_SECRET_THING'])
  })
})
