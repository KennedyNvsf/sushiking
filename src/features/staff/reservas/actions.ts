'use server'

import * as Sentry from '@sentry/nextjs'

import { toE164 } from '@/lib/phone/e164'
import { createClient } from '@/lib/supabase/server'

import { phoneBookingSchema, statusActionSchema } from './schema'

/**
 * Staff Reservas Server Actions (#17). They call the #51 functions as the signed-in staff member,
 * so the role check, the day lock and the status rules all run in the database. Errors map to a
 * few kinds the screen can explain; Sentry gets only the Postgres code (never a name or phone).
 */
export type StatusResult =
  | { ok: true }
  | { ok: false; reason: 'forbidden' | 'not_found' | 'not_allowed' | 'no_table' | 'failed' }

const statusRpc = {
  arrive: 'staff_mark_arrived',
  no_show: 'staff_mark_no_show',
  undo: 'staff_undo',
} as const

export async function setBookingStatus(input: unknown): Promise<StatusResult> {
  const parsed = statusActionSchema.safeParse(input)
  if (!parsed.success) return { ok: false, reason: 'not_found' }

  const supabase = await createClient()
  const { error } = await supabase.rpc(statusRpc[parsed.data.action], {
    p_reservation_id: parsed.data.id,
  })
  if (!error) return { ok: true }
  if (error.code === '42501') return { ok: false, reason: 'forbidden' }
  if (error.code === 'P0404') return { ok: false, reason: 'not_found' }
  if (error.code === '22023') return { ok: false, reason: 'not_allowed' }
  if (error.code === 'P0409') return { ok: false, reason: 'no_table' }
  Sentry.captureMessage('staff status change failed', {
    level: 'error',
    tags: { pg_code: error.code, action: parsed.data.action },
  })
  return { ok: false, reason: 'failed' }
}

export type PhoneBookingResult =
  | { ok: true; code: string; arrivalAt: string }
  | { ok: false; reason: 'invalid'; fields: string[] }
  | { ok: false; reason: 'full' | 'forbidden' | 'failed' }

export async function createPhoneBooking(input: unknown): Promise<PhoneBookingResult> {
  const parsed = phoneBookingSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      reason: 'invalid',
      fields: [...new Set(parsed.error.issues.map((issue) => String(issue.path[0])))],
    }
  }
  const phone = toE164(parsed.data.phone)
  if (phone === null) return { ok: false, reason: 'invalid', fields: ['phone'] }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('staff_create_phone_booking', {
    p_arrival: parsed.data.arrivalAt,
    p_party: parsed.data.partySize,
    p_name: parsed.data.name,
    p_phone: phone,
    ...(parsed.data.notes ? { p_notes: parsed.data.notes } : {}),
  })
  const booked = data?.[0]
  if (!error && booked) return { ok: true, code: booked.code, arrivalAt: parsed.data.arrivalAt }
  if (error?.code === 'P0409') return { ok: false, reason: 'full' }
  if (error?.code === '42501') return { ok: false, reason: 'forbidden' }
  // 22023: the slot passed or isn't today's.
  if (error?.code === '22023') return { ok: false, reason: 'invalid', fields: ['arrivalAt'] }
  Sentry.captureMessage('staff phone booking failed', {
    level: 'error',
    tags: { pg_code: error?.code ?? 'no_row' },
  })
  return { ok: false, reason: 'failed' }
}
