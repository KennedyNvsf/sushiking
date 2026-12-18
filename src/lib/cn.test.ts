import { describe, expect, it } from 'vitest'

import { cn } from './cn'

describe('cn', () => {
  it('keeps a text style and a text colour together', () => {
    expect(cn('text-label', 'text-fg')).toBe('text-label text-fg')
  })

  it('lets a later text style replace an earlier one', () => {
    expect(cn('text-label text-fg', 'text-body-m')).toBe('text-fg text-body-m')
  })

  it('lets a later colour replace an earlier one', () => {
    expect(cn('bg-primary', 'bg-inverse')).toBe('bg-inverse')
  })

  it('drops falsy values', () => {
    expect(cn('px-7', false, undefined, 'py-4')).toBe('px-7 py-4')
  })
})
