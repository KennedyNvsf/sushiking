import { describe, expect, it } from 'vitest'

import { bookingSchema, toRpcArgs } from './schema'
import { nearestFree, type Slot, slotsFor, toSlot } from './slots'

const at = (hhmm: string) => `2031-03-10T${hhmm}:00.000Z` // winter: Lisbon = UTC
const slot = (hhmm: string, partySize: number, status: Slot['status'], tablesLeft = 3): Slot => ({
  arrivalAt: at(hhmm),
  partySize,
  service: hhmm < '16:00' ? 'almoco' : 'jantar',
  tablesLeft,
  status,
})

const day: Slot[] = [
  slot('12:00', 2, 'livre'),
  slot('19:00', 2, 'livre'),
  slot('19:30', 2, 'esgotado', 0),
  slot('20:00', 2, 'esgotado', 0),
  slot('20:30', 2, 'quase_cheio', 1),
  slot('21:00', 2, 'livre'),
  slot('20:00', 4, 'livre'),
]
const tenAm = new Date(at('10:00'))

describe('toSlot', () => {
  it('normalises the instant to ISO UTC', () => {
    expect(
      toSlot({
        arrival_at: '2031-03-10 19:00:00+00',
        party_size: 2,
        service: 'jantar',
        tables_left: 1,
        status: 'quase_cheio',
      }).arrivalAt,
    ).toBe('2031-03-10T19:00:00.000Z')
  })
})

describe('slotsFor', () => {
  it('keeps one party size, in time order, and drops slots already past', () => {
    expect(slotsFor(day, 2, new Date(at('19:15'))).map((s) => s.arrivalAt)).toEqual([
      at('19:30'),
      at('20:00'),
      at('20:30'),
      at('21:00'),
    ])
  })
})

describe('nearestFree', () => {
  it('offers the 2 nearest bookable slots for the same party, skipping full ones', () => {
    const found = nearestFree(day, { arrivalAt: at('20:00'), partySize: 2 }, tenAm)
    expect(found.map((s) => s.arrivalAt)).toEqual([at('20:30'), at('19:00')])
  })

  it('prefers the earlier slot on a tie', () => {
    const found = nearestFree(day, { arrivalAt: at('19:30'), partySize: 2 }, tenAm, 1)
    expect(found.map((s) => s.arrivalAt)).toEqual([at('19:00')])
  })

  it('never offers a slot that has passed', () => {
    const found = nearestFree(day, { arrivalAt: at('20:00'), partySize: 2 }, new Date(at('20:45')))
    expect(found.map((s) => s.arrivalAt)).toEqual([at('21:00')])
  })

  it('returns nothing when the day is full for that party', () => {
    expect(nearestFree(day, { arrivalAt: at('20:00'), partySize: 3 }, tenAm)).toEqual([])
  })
})

describe('bookingSchema', () => {
  const valid = {
    arrivalAt: at('19:00'),
    partySize: 2,
    name: 'Ana Silva',
    phone: '912 345 678',
    email: '',
    notes: '',
    consent: true,
    website: '',
  }

  it('accepts a booking and maps it to the RPC arguments', () => {
    const parsed = bookingSchema.parse({ ...valid, notes: ' Cadeira de bebé ' })
    expect(toRpcArgs(parsed, 'k'.repeat(64))).toEqual({
      p_arrival: at('19:00'),
      p_party: 2,
      p_name: 'Ana Silva',
      p_phone: '+351912345678',
      p_consent: true,
      p_client_key: 'k'.repeat(64),
      p_notes: 'Cadeira de bebé',
    })
  })

  it('allows 1 to 4 people online', () => {
    expect(bookingSchema.safeParse({ ...valid, partySize: 5 }).success).toBe(false)
    expect(bookingSchema.safeParse({ ...valid, partySize: 0 }).success).toBe(false)
    expect(bookingSchema.safeParse({ ...valid, partySize: 4 }).success).toBe(true)
  })

  it('requires consent, a valid phone and a real instant', () => {
    expect(bookingSchema.safeParse({ ...valid, consent: false }).success).toBe(false)
    expect(bookingSchema.safeParse({ ...valid, phone: '123' }).success).toBe(false)
    expect(bookingSchema.safeParse({ ...valid, arrivalAt: '19:00' }).success).toBe(false)
  })

  it('limits notes to 300 characters', () => {
    expect(bookingSchema.safeParse({ ...valid, notes: 'a'.repeat(301) }).success).toBe(false)
  })
})

describe('lisbonDayLabel', () => {
  it('writes the Lisbon day as "sábado 20 dez"', async () => {
    const { lisbonDayLabel } = await import('@/lib/time/lisbon')
    expect(lisbonDayLabel('2026-12-19T23:30:00Z')).toBe('sábado 19 dez')
    // 23:30 UTC on 30 June is already 1 July in Lisbon (summer time).
    expect(lisbonDayLabel('2027-06-30T23:30:00Z')).toBe('quinta-feira 1 jul')
  })
})
