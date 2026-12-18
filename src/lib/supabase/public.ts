import { createClient } from '@supabase/supabase-js'

import { getPublicEnv } from '@/lib/env/public'

import type { Database } from './database.types'

/**
 * Anon client without a session or cookies, for public reads (menu, slot availability). Safe inside
 * `'use cache'`: its output never depends on who is asking, so cached results can't leak between
 * visitors. RLS still applies.
 */
export function createPublicClient() {
  const env = getPublicEnv()
  return createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}
