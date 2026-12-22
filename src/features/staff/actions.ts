'use server'

import * as Sentry from '@sentry/nextjs'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { createClient } from '@/lib/supabase/server'

/**
 * Staff sign-in and sign-out (#16). One generic message for any wrong credential, so the form
 * never says whether an email exists. Supabase Auth rate-limits attempts. After sign-in the
 * person goes back to the page they asked for, but only within /staff (no open redirect).
 */
export type SignInState = { error: 'invalid' | 'missing' | 'failed' } | null

const credentials = z.object({
  email: z.email(),
  password: z.string().min(1).max(200),
  next: z.string().optional(),
})

const safeNext = (next: string | undefined) =>
  next && /^\/staff(\/[a-z-]*)*$/.test(next) && !next.startsWith('/staff/entrar') ? next : '/staff'

export async function signIn(_: SignInState, form: FormData): Promise<SignInState> {
  const parsed = credentials.safeParse({
    email: form.get('email'),
    password: form.get('password'),
    next: form.get('next') ?? undefined,
  })
  if (!parsed.success) return { error: 'missing' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })
  if (error) {
    if (error.code === 'invalid_credentials' || error.status === 400) return { error: 'invalid' }
    // Never the email or the message: only the code.
    Sentry.captureMessage('staff sign-in failed', {
      level: 'warning',
      tags: { code: error.code ?? 'none' },
    })
    return { error: 'failed' }
  }
  redirect(safeNext(parsed.data.next))
}

export async function signOut(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/staff/entrar')
}
