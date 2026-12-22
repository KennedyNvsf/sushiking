import type { Database } from '@/lib/supabase/database.types'
import { lisbonTime, lisbonToday } from '@/lib/time/lisbon'

import type { StaffRole } from '../session'

/**
 * Staff Reservas (#17): what the list shows for each of today's bookings and which actions a
 * role may take. Pure and unit-tested; the database enforces the same rules again (#51).
 */
type Row = Database['public']['Tables']['reservations']['Row']

export type BookingStatus = Row['status']
export type BookingSource = Row['source']
export type Service = Database['public']['Enums']['service']

export type StaffBooking = {
  id: string
  code: string
  /** ISO instant (UTC). */
  arrivalAt: string
  partySize: number
  status: BookingStatus
  source: BookingSource
  name: string
  notes: string | null
  tableLabel: string | null
}

/** The Booking status component's states (Figma 136:22). */
export type DisplayStatus =
  'confirmada' | 'a_chegar' | 'atrasada' | 'sentada' | 'nao_veio' | 'cancelada'

export type StaffAction = 'arrive' | 'no_show' | 'undo'

/** A confirmed booking shows "A chegar" from this long before its time. */
export const ARRIVING_WINDOW_MIN = 30
/** At +15 min the no-show job frees the table (restaurant_settings.no_show_grace_min). */
export const NO_SHOW_GRACE_MIN = 15
/** Lunch arrivals end at 14:00 and dinner starts at 19:00: anything before 17:00 is lunch. */
const DINNER_FROM_HOUR = 17

const MINUTE = 60_000

export function serviceOf(arrivalAt: string): Service {
  const hour = Number(lisbonTime(arrivalAt).slice(0, 2))
  return hour < DINNER_FROM_HOUR ? 'almoco' : 'jantar'
}

/** The service on now: lunch until 17:00 Lisbon, dinner after. */
export function currentService(now: Date): Service {
  return serviceOf(now.toISOString())
}

export function isToday(arrivalAt: string, now: Date): boolean {
  return lisbonToday(new Date(arrivalAt)) === lisbonToday(now)
}

export function minutesLate(booking: Pick<StaffBooking, 'arrivalAt'>, now: Date): number {
  return Math.floor((now.getTime() - new Date(booking.arrivalAt).getTime()) / MINUTE)
}

export function displayStatus(booking: StaffBooking, now: Date): DisplayStatus {
  switch (booking.status) {
    case 'seated':
    case 'completed':
      return 'sentada'
    case 'no_show':
      return 'nao_veio'
    case 'cancelled':
      return 'cancelada'
    case 'confirmed': {
      const late = minutesLate(booking, now)
      if (late > 0) return 'atrasada'
      return late >= -ARRIVING_WINDOW_MIN ? 'a_chegar' : 'confirmada'
    }
  }
}

/**
 * The brief's matrix (§3): Sala and Gerente mark arrivals and undo; only Gerente marks a no-show
 * by hand, and only once the time has passed. Desfazer brings a seated or no-show booking back.
 */
export function actionsFor(booking: StaffBooking, now: Date, role: StaffRole): StaffAction[] {
  switch (booking.status) {
    case 'confirmed':
      return role === 'gerente' && minutesLate(booking, now) > 0
        ? ['arrive', 'no_show']
        : ['arrive']
    case 'seated':
    case 'no_show':
      return ['undo']
    case 'completed':
    case 'cancelled':
      return []
  }
}

/** Not active: shown faded at the end of their time (Figma 137:485). */
export function isInactive(booking: StaffBooking): boolean {
  return booking.status === 'no_show' || booking.status === 'cancelled'
}

export function summarise(bookings: readonly StaffBooking[]): { active: number; people: number } {
  const active = bookings.filter((booking) => !isInactive(booking))
  return { active: active.length, people: active.reduce((sum, b) => sum + b.partySize, 0) }
}

/** Today's bookings for one service, in arrival order (then name). */
export function forService(
  bookings: readonly StaffBooking[],
  service: Service,
  now: Date,
): StaffBooking[] {
  return bookings
    .filter(
      (booking) => isToday(booking.arrivalAt, now) && serviceOf(booking.arrivalAt) === service,
    )
    .sort((a, b) => a.arrivalAt.localeCompare(b.arrivalAt) || a.name.localeCompare(b.name, 'pt'))
}

/** When the no-show job frees (or freed) the table. */
export function releasedAt(booking: Pick<StaffBooking, 'arrivalAt'>): string {
  return lisbonTime(new Date(new Date(booking.arrivalAt).getTime() + NO_SHOW_GRACE_MIN * MINUTE))
}
