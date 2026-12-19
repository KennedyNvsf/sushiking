import { describe, expect, it } from 'vitest'

import { toE164 } from '@/lib/phone/e164'
import { lisbonToday } from '@/lib/time/lisbon'

import { contactSchema, toRpcArgs } from './schema'

const valid = {
  subject: 'grupo',
  name: 'Ana Silva',
  phone: '912 345 678',
  date: '',
  people: '',
  email: '',
  message: 'Somos 8.',
  consent: true,
  website: '',
} as const

describe('toE164', () => {
  it.each([
    ['912 345 678', '+351912345678'],
    ['+351 912 345 678', '+351912345678'],
    ['00351 252 217 286', '+351252217286'],
    ['(+44) 20 7946 0958', '+442079460958'],
  ])('normalises %s', (raw, expected) => {
    expect(toE164(raw)).toBe(expected)
  })

  it.each(['12345', '812 345 678', '+351 512 345 678', 'abc', ''])('rejects %s', (raw) => {
    expect(toE164(raw)).toBeNull()
  })
})

describe('lisbonToday', () => {
  it('uses the Lisbon date, not UTC', () => {
    // 23:30 UTC on 30 June is already 1 July in Lisbon (summer time, UTC+1).
    expect(lisbonToday(new Date('2027-06-30T23:30:00Z'))).toBe('2027-07-01')
  })
})

describe('contactSchema', () => {
  it('accepts a minimal message', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true)
  })

  it('requires consent', () => {
    expect(contactSchema.safeParse({ ...valid, consent: false }).success).toBe(false)
  })

  it('rejects a date in the past and accepts today', () => {
    expect(contactSchema.safeParse({ ...valid, date: '2000-01-01' }).success).toBe(false)
    expect(contactSchema.safeParse({ ...valid, date: lisbonToday() }).success).toBe(true)
  })

  it('checks people, email and the message length', () => {
    expect(contactSchema.safeParse({ ...valid, people: '0' }).success).toBe(false)
    expect(contactSchema.safeParse({ ...valid, people: '2.5' }).success).toBe(false)
    expect(contactSchema.safeParse({ ...valid, email: 'ana@' }).success).toBe(false)
    expect(contactSchema.safeParse({ ...valid, message: 'a'.repeat(501) }).success).toBe(false)
    expect(contactSchema.safeParse({ ...valid, message: '   ' }).success).toBe(false)
  })

  it('maps to the RPC arguments, leaving out empty optionals', () => {
    const parsed = contactSchema.parse({ ...valid, people: '8', email: ' Ana@Exemplo.pt ' })
    expect(toRpcArgs(parsed, 'k'.repeat(32))).toEqual({
      p_subject: 'grupo',
      p_name: 'Ana Silva',
      p_phone: '+351912345678',
      p_message: 'Somos 8.',
      p_consent: true,
      p_client_key: 'k'.repeat(32),
      p_party_size: 8,
      p_email: 'Ana@Exemplo.pt',
    })
  })
})
