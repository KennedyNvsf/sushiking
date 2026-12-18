import { describe, expect, it } from 'vitest'

import { isCurrentPath } from './nav-links'

describe('isCurrentPath', () => {
  it('matches the page itself', () => {
    expect(isCurrentPath('/precos', '/precos')).toBe(true)
  })

  it('matches pages nested under it', () => {
    expect(isCurrentPath('/cardapio/sushi', '/cardapio')).toBe(true)
  })

  it('does not match a page that only shares a prefix', () => {
    expect(isCurrentPath('/reservar-grupo', '/reservar')).toBe(false)
  })

  it('does not match the home page', () => {
    expect(isCurrentPath('/', '/precos')).toBe(false)
  })
})
