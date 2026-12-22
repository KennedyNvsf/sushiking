import { describe, expect, it } from 'vitest'

import { formatPhone, toE164 } from './e164'

describe('formatPhone', () => {
  it('groups Portuguese numbers in threes', () => {
    expect(formatPhone('+351912345678')).toBe('+351 912 345 678')
  })
  it('leaves other numbers as stored', () => {
    expect(formatPhone('+34612345678')).toBe('+34612345678')
  })
  it('round-trips with toE164', () => {
    expect(formatPhone(toE164('912 345 678') ?? '')).toBe('+351 912 345 678')
  })
})
