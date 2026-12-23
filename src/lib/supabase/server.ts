import 'server-only'

import { createServerClient } from '@supabase/ssr'
import { io } from 'next/cache'
import { cookies } from 'next/headers'

import { getPublicEnv } from '@/lib/env/public'

import type { Database } from './database.types'

/**
 * Supabase client for Server Components, Server Actions and Route Handlers (anon key with the
 * staff session cookie; RLS applies). Guests never use it to query tables directly: their writes
 * go through Server Actions that call security-definer functions (ADR-003).
 */
export async function createClient() {
  const env = getPublicEnv()
  const cookieStore = await cookies()
  // auth-js reads the clock (Date.now) as soon as the client starts loading the session. Under
  // Cache Components that must be marked request-time, or a signed-in staff page fails to render
  // (found by the #19 journey). Resolves at once during a request and in Server Actions.
  await io()

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options)
            }
          } catch {
            // Called from a Server Component, where cookies are read-only. The session is
            // refreshed in src/proxy.ts (ticket #16).
          }
        },
      },
    },
  )
}
