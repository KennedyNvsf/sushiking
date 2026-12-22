import type { StaffBooking } from './bookings'

/** Booking rows as the staff list reads them (server query and live hook share this). */
export const BOOKING_COLUMNS =
  'id, code, arrival_at, party_size, status, source, guest_name, notes, tables(label)' as const

type BookingRow = {
  id: string
  code: string
  arrival_at: string
  party_size: number
  status: StaffBooking['status']
  source: StaffBooking['source']
  guest_name: string | null
  notes: string | null
  tables: { label: string } | null
}

export function toStaffBooking(row: BookingRow): StaffBooking {
  return {
    id: row.id,
    code: row.code,
    arrivalAt: new Date(row.arrival_at).toISOString(),
    partySize: row.party_size,
    status: row.status,
    source: row.source,
    // Anonymised rows have no name; they are older than today, but never render "null".
    name: row.guest_name ?? '—',
    notes: row.notes,
    tableLabel: row.tables?.label ?? null,
  }
}

export function todayWindow(now: Date): { from: string; to: string } {
  const day = 24 * 60 * 60 * 1000
  return {
    from: new Date(now.getTime() - day).toISOString(),
    to: new Date(now.getTime() + day).toISOString(),
  }
}
