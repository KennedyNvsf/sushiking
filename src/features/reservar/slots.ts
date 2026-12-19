import type { Database } from '@/lib/supabase/database.types'

/**
 * Today's arrival slots as the website sees them (public slot_availability, ticket #8): pure
 * helpers shared by the server query, the live hook and the booking action. Unit-tested.
 */
type SlotRow = Database['public']['Tables']['slot_availability']['Row']

export type SlotStatus = SlotRow['status']
export type Service = SlotRow['service']

export type Slot = {
  /** ISO instant (UTC). Display with lisbonTime(). */
  arrivalAt: string
  partySize: number
  service: Service
  tablesLeft: number
  status: SlotStatus
}

export const SLOT_COLUMNS = 'arrival_at, party_size, service, tables_left, status' as const

export function toSlot(
  row: Pick<SlotRow, 'arrival_at' | 'party_size' | 'service' | 'tables_left' | 'status'>,
): Slot {
  return {
    arrivalAt: new Date(row.arrival_at).toISOString(),
    partySize: row.party_size,
    service: row.service,
    tablesLeft: row.tables_left,
    status: row.status,
  }
}

/** Slots for one party size still ahead of `now`, in time order. */
export function slotsFor(slots: readonly Slot[], partySize: number, now: Date): Slot[] {
  return slots
    .filter((slot) => slot.partySize === partySize && new Date(slot.arrivalAt) > now)
    .sort((a, b) => a.arrivalAt.localeCompare(b.arrivalAt))
}

/**
 * When the chosen slot fills while the guest is typing (ticket #9 acceptance): the `count`
 * nearest bookable slots for the same party, closest in time first, earlier one first on a tie.
 */
export function nearestFree(
  slots: readonly Slot[],
  wanted: { arrivalAt: string; partySize: number },
  now: Date,
  count = 2,
): Slot[] {
  const target = new Date(wanted.arrivalAt).getTime()
  return slotsFor(slots, wanted.partySize, now)
    .filter((slot) => slot.status !== 'esgotado' && slot.arrivalAt !== wanted.arrivalAt)
    .sort((a, b) => {
      const distance =
        Math.abs(new Date(a.arrivalAt).getTime() - target) -
        Math.abs(new Date(b.arrivalAt).getTime() - target)
      return distance !== 0 ? distance : a.arrivalAt.localeCompare(b.arrivalAt)
    })
    .slice(0, count)
}
