'use server'

import * as Sentry from '@sentry/nextjs'
import { headers } from 'next/headers'

import { createPublicClient } from '@/lib/supabase/public'

import { contactSchema, toRpcArgs } from './schema'

/**
 * Sends a "Grupos e eventos" message (ticket #11). Validates with the shared schema, drops
 * honeypot hits quietly, then calls submit_contact_message(), which rate-limits and stores in one
 * transaction. The visitor's IP is never stored: only a SHA-256 hash, as the rate-limit key.
 * Nothing personal reaches Sentry: on failure only the Postgres error code is reported.
 */
export type ContactResult =
  | { ok: true }
  | { ok: false; reason: 'invalid'; fields: string[] }
  | { ok: false; reason: 'rate_limited' | 'failed' }

async function clientKey(): Promise<string> {
  const list = await headers()
  const ip =
    list.get('x-forwarded-for')?.split(',')[0]?.trim() ?? list.get('x-real-ip') ?? 'unknown'
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`sk-contact:${ip}`))
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export async function sendContactMessage(input: unknown): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      reason: 'invalid',
      fields: [...new Set(parsed.error.issues.map((issue) => String(issue.path[0])))],
    }
  }
  // A bot filled the hidden field: pretend it worked, store nothing.
  if (parsed.data.website !== '') return { ok: true }

  const { error } = await createPublicClient().rpc(
    'submit_contact_message',
    toRpcArgs(parsed.data, await clientKey()),
  )
  if (!error) return { ok: true }
  if (error.code === 'P0429') return { ok: false, reason: 'rate_limited' }
  // The error's message and details can quote the row (name, phone): send the code only.
  Sentry.captureMessage('contact message failed', { level: 'error', tags: { pg_code: error.code } })
  return { ok: false, reason: 'failed' }
}
