import 'server-only'

import { createPublicClient } from '@/lib/supabase/public'

import { SLOT_COLUMNS, type Slot, toSlot } from './slots'

/**
 * Today's slots from the public slot_availability (no personal data). Never cached: /reservar
 * is dynamic (CLAUDE.md, Rendering) and the live hook keeps it current after the first paint.
 */
export class AvailabilityError extends Error {
  override name = 'AvailabilityError'
}

export async function getTodaySlots(): Promise<Slot[]> {
  const { data, error } = await createPublicClient()
    .from('slot_availability')
    .select(SLOT_COLUMNS)
    .order('arrival_at')
    .order('party_size')
  if (error) throw new AvailabilityError(`Could not load availability: ${error.code}`)
  return data.map(toSlot)
}

export type ManagedBooking = {
  code: string
  arrivalAt: string
  partySize: number
  status: 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no_show'
  firstName: string
  cancellable: boolean
}

/** The booking behind a manage link, or null when the link is unknown (or the data is gone). */
export async function getBookingByToken(token: string): Promise<ManagedBooking | null> {
  const { data, error } = await createPublicClient().rpc('reservation_by_token', { p_token: token })
  if (error) throw new AvailabilityError(`Could not read the booking: ${error.code}`)
  const row = data[0]
  if (!row) return null
  return {
    code: row.code,
    arrivalAt: new Date(row.arrival_at).toISOString(),
    partySize: row.party_size,
    status: row.status,
    firstName: row.first_name,
    cancellable: row.cancellable,
  }
}
