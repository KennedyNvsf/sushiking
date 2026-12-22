import 'server-only'

import { createClient } from '@/lib/supabase/server'

import { isToday, type StaffBooking } from './bookings'
import { BOOKING_COLUMNS, todayWindow, toStaffBooking } from './rows'

/**
 * Staff Reservas reads (#17), as the signed-in staff member: RLS gives bookings to Sala and
 * Gerente only. The list covers a 48-hour window around now and keeps Lisbon's today, which is
 * simpler than computing the day's UTC bounds (and correct across the clock change).
 */
export class ReservasError extends Error {
  override name = 'ReservasError'
}

export async function getTodayBookings(now: Date): Promise<StaffBooking[]> {
  const supabase = await createClient()
  const { from, to } = todayWindow(now)
  const { data, error } = await supabase
    .from('reservations')
    .select(BOOKING_COLUMNS)
    .gte('arrival_at', from)
    .lt('arrival_at', to)
    .order('arrival_at')
  if (error) throw new ReservasError(`Could not load bookings: ${error.code}`)
  return data.map(toStaffBooking).filter((booking) => isToday(booking.arrivalAt, now))
}

/** "15 mesas para reservas online" (Figma 137:446). */
export async function getBookableTables(): Promise<number> {
  const supabase = await createClient()
  const { count, error } = await supabase
    .from('tables')
    .select('id', { count: 'exact', head: true })
    .eq('is_bookable', true)
  if (error) throw new ReservasError(`Could not count tables: ${error.code}`)
  return count ?? 0
}
