import { describe, expect, it } from 'vitest'

import {
  actionsFor,
  currentService,
  displayStatus,
  forService,
  releasedAt,
  serviceOf,
  type StaffBooking,
  summarise,
} from './bookings'

// A winter evening: Lisbon is UTC+0, so Lisbon wall-clock = UTC here.
const at = (hhmm: string) => `2026-12-19T${hhmm}:00.000Z`
const now = new Date(at('19:39'))

const booking = (over: Partial<StaffBooking> = {}): StaffBooking => ({
  id: '1',
  code: 'ABC234',
  arrivalAt: at('20:00'),
  partySize: 2,
  status: 'confirmed',
  source: 'web',
  name: 'Rui C.',
  notes: null,
  tableLabel: null,
  ...over,
})

describe('serviceOf / currentService', () => {
  it('splits lunch and dinner at 17:00 Lisbon', () => {
    expect(serviceOf(at('13:30'))).toBe('almoco')
    expect(serviceOf(at('19:00'))).toBe('jantar')
    expect(currentService(new Date(at('16:59')))).toBe('almoco')
    expect(currentService(new Date(at('17:00')))).toBe('jantar')
  })
  it('uses Lisbon time in summer (UTC+1)', () => {
    // 15:30 UTC on 1 July is 16:30 in Lisbon: still lunch.
    expect(serviceOf('2027-07-01T15:30:00.000Z')).toBe('almoco')
    expect(serviceOf('2027-07-01T16:30:00.000Z')).toBe('jantar')
  })
})

describe('displayStatus', () => {
  it('confirmed: Confirmada, then A chegar 30 min before, then Atrasada after the time', () => {
    expect(displayStatus(booking({ arrivalAt: at('20:30') }), now)).toBe('confirmada')
    expect(displayStatus(booking({ arrivalAt: at('20:00') }), now)).toBe('a_chegar')
    expect(displayStatus(booking({ arrivalAt: at('19:30') }), now)).toBe('atrasada')
  })
  it('maps the other statuses', () => {
    expect(displayStatus(booking({ status: 'seated' }), now)).toBe('sentada')
    expect(displayStatus(booking({ status: 'completed' }), now)).toBe('sentada')
    expect(displayStatus(booking({ status: 'no_show' }), now)).toBe('nao_veio')
    expect(displayStatus(booking({ status: 'cancelled' }), now)).toBe('cancelada')
  })
})

describe('actionsFor (brief §3)', () => {
  const late = booking({ arrivalAt: at('19:30') })
  it('Sala: Chegou on a confirmed booking, never Não veio', () => {
    expect(actionsFor(late, now, 'sala')).toEqual(['arrive'])
  })
  it('Gerente: Não veio only once the time has passed', () => {
    expect(actionsFor(late, now, 'gerente')).toEqual(['arrive', 'no_show'])
    expect(actionsFor(booking(), now, 'gerente')).toEqual(['arrive'])
  })
  it('Desfazer on seated and no-show, nothing on cancelled', () => {
    expect(actionsFor(booking({ status: 'seated' }), now, 'sala')).toEqual(['undo'])
    expect(actionsFor(booking({ status: 'no_show' }), now, 'sala')).toEqual(['undo'])
    expect(actionsFor(booking({ status: 'cancelled' }), now, 'gerente')).toEqual([])
  })
})

describe('forService / summarise / releasedAt', () => {
  const list = [
    booking({ id: 'a', arrivalAt: at('20:00'), name: 'Marta L.', partySize: 3 }),
    booking({ id: 'b', arrivalAt: at('19:00'), name: 'Sofia A.', status: 'no_show' }),
    booking({ id: 'c', arrivalAt: at('13:00'), name: 'Almoço' }),
    booking({ id: 'd', arrivalAt: '2026-12-20T19:00:00.000Z', name: 'Amanhã' }),
    booking({ id: 'e', arrivalAt: at('20:00'), name: 'Inês F.', partySize: 4 }),
  ]
  it("keeps today's bookings of the service in time order", () => {
    expect(forService(list, 'jantar', now).map((b) => b.id)).toEqual(['b', 'e', 'a'])
    expect(forService(list, 'almoco', now).map((b) => b.id)).toEqual(['c'])
  })
  it('counts only active bookings and their people', () => {
    expect(summarise(forService(list, 'jantar', now))).toEqual({ active: 2, people: 7 })
  })
  it('the table is freed 15 min after the time', () => {
    expect(releasedAt({ arrivalAt: at('19:00') })).toBe('19:15')
  })
})
