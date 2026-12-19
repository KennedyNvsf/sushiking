import { describe, expect, it } from 'vitest'

import { lisbonMinutes, todayFallback, todayStatus } from './today'

const at = (hh: number, mm = 0) => hh * 60 + mm

describe('todayStatus', () => {
  it('walks through the day (long, desktop)', () => {
    expect(todayStatus(at(9), 'long')).toBe('Abre às 12:00')
    expect(todayStatus(at(12), 'long')).toBe('Aberto · 12:00 – 15:00')
    expect(todayStatus(at(14, 59), 'long')).toBe('Aberto · 12:00 – 15:00')
    expect(todayStatus(at(15), 'long')).toBe('Abre às 19:00')
    expect(todayStatus(at(19, 30), 'long')).toBe('Aberto · 19:00 – 23:00')
    expect(todayStatus(at(23), 'long')).toBe('Abre amanhã às 12:00')
  })

  it('uses the short form on phones', () => {
    expect(todayStatus(at(13), 'short')).toBe('Aberto até 15:00')
    expect(todayStatus(at(20), 'short')).toBe('Aberto até 23:00')
  })

  it('has a fallback with both services', () => {
    expect(todayFallback).toBe('12:00 – 15:00 · 19:00 – 23:00')
  })
})

describe('lisbonMinutes', () => {
  it('reads Lisbon time in winter (UTC+0) and summer (UTC+1)', () => {
    expect(lisbonMinutes(new Date('2027-01-11T20:15:00Z'))).toBe(at(20, 15))
    expect(lisbonMinutes(new Date('2027-07-11T20:15:00Z'))).toBe(at(21, 15))
  })
})
