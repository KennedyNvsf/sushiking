'use server'

import * as Sentry from '@sentry/nextjs'

import { clientKey } from '@/lib/security/client-key'
import { createPublicClient } from '@/lib/supabase/public'

import { getTodaySlots } from './queries'
import { bookingSchema, manageTokenSchema, toRpcArgs } from './schema'
import { nearestFree, type Slot } from './slots'

/**
 * Booking Server Actions (ticket #9). createReservation validates with the shared schema, drops
 * honeypot hits, hashes the IP for the rate limit and calls create_reservation(), which locks the
 * day, re-checks capacity and inserts in one transaction. If the slot filled meanwhile, the result
 * carries the 2 nearest free slots for the same party. Sentry gets only the Postgres error code:
 * the message could quote the guest's name or phone.
 */
export type BookingResult =
  | { ok: true; code: string; manageToken: string; arrivalAt: string; partySize: number }
  | { ok: false; reason: 'invalid'; fields: string[] }
  | { ok: false; reason: 'full'; alternatives: Slot[] }
  | { ok: false; reason: 'rate_limited' | 'failed' }

export async function createReservation(input: unknown): Promise<BookingResult> {
  const parsed = bookingSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      reason: 'invalid',
      fields: [...new Set(parsed.error.issues.map((issue) => String(issue.path[0])))],
    }
  }
  // A bot filled the hidden field: refuse with the generic failure and book nothing (a fake
  // success would need a fake code; bots learn nothing either way).
  if (parsed.data.website !== '') return { ok: false, reason: 'failed' }

  const { data, error } = await createPublicClient().rpc(
    'create_reservation',
    toRpcArgs(parsed.data, await clientKey('booking')),
  )
  const booked = data?.[0]
  if (!error && booked) {
    return {
      ok: true,
      code: booked.code,
      manageToken: booked.manage_token,
      arrivalAt: parsed.data.arrivalAt,
      partySize: parsed.data.partySize,
    }
  }

  if (error?.code === 'P0409') {
    const alternatives = nearestFree(
      await getTodaySlots(),
      {
        arrivalAt: new Date(parsed.data.arrivalAt).toISOString(),
        partySize: parsed.data.partySize,
      },
      new Date(),
    )
    return { ok: false, reason: 'full', alternatives }
  }
  if (error?.code === 'P0429') return { ok: false, reason: 'rate_limited' }
  // 22023: the slot passed or isn't today's (a page left open past midnight); show it as invalid.
  if (error?.code === '22023') return { ok: false, reason: 'invalid', fields: ['arrivalAt'] }

  Sentry.captureMessage('reservation failed', {
    level: 'error',
    tags: { pg_code: error?.code ?? 'no_row' },
  })
  return { ok: false, reason: 'failed' }
}

export type CancelResult =
  { ok: true } | { ok: false; reason: 'not_found' | 'not_cancellable' | 'failed' }

export async function cancelReservation(token: unknown): Promise<CancelResult> {
  const parsed = manageTokenSchema.safeParse(token)
  if (!parsed.success) return { ok: false, reason: 'not_found' }

  const { error } = await createPublicClient().rpc('cancel_reservation', { p_token: parsed.data })
  if (!error) return { ok: true }
  if (error.code === 'P0404') return { ok: false, reason: 'not_found' }
  if (error.code === '22023') return { ok: false, reason: 'not_cancellable' }
  Sentry.captureMessage('reservation cancel failed', {
    level: 'error',
    tags: { pg_code: error.code },
  })
  return { ok: false, reason: 'failed' }
}
