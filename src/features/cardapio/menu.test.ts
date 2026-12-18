import { describe, expect, it } from 'vitest'

import { formatPrice, MenuDataError, toMenu, type MenuCategoryRow } from './menu'

type ItemRow = MenuCategoryRow['menu_items'][number]

const item = (overrides: Partial<ItemRow>): ItemRow => ({
  id: 'i1',
  name: 'Sashimi de salmão',
  description: null,
  type: 'incluido',
  price_cents: null,
  photo_path: null,
  is_available: true,
  position: 1,
  ...overrides,
})

const bebidas: MenuCategoryRow = {
  id: 'c2',
  slug: 'bebidas',
  name: 'Bebidas',
  description: 'Sumos naturais.',
  position: 8,
  menu_items: [
    item({ id: 'b2', name: 'Cerveja Asahi', type: 'bebida', price_cents: 300, position: 2 }),
    item({ id: 'b1', name: 'Água', type: 'bebida', price_cents: 150, position: 1 }),
  ],
}

const sushi: MenuCategoryRow = {
  id: 'c1',
  slug: 'sushi-sashimi',
  name: 'Sushi & Sashimi',
  description: null,
  position: 2,
  menu_items: [
    item({
      id: 's2',
      name: 'Sashimi de atum',
      type: 'extra',
      price_cents: 450,
      position: 2,
      is_available: false,
    }),
    item({ id: 's1', position: 1 }),
  ],
}

describe('toMenu', () => {
  const menu = toMenu([bebidas, sushi])

  it('orders categories and items by position', () => {
    expect(menu.categories.map((c) => c.slug)).toEqual(['sushi-sashimi', 'bebidas'])
    expect(menu.categories[0]?.items.map((i) => i.id)).toEqual(['s1', 's2'])
    expect(menu.categories[1]?.items.map((i) => i.id)).toEqual(['b1', 'b2'])
  })

  it('gives included dishes no price and extras and drinks theirs', () => {
    expect(menu.categories[0]?.items[0]).toEqual({
      id: 's1',
      name: 'Sashimi de salmão',
      description: null,
      photoPath: null,
      isAvailable: true,
      kind: 'incluido',
    })
    expect(menu.categories[0]?.items[1]).toMatchObject({
      kind: 'extra',
      priceCents: 450,
      isAvailable: false,
    })
    expect(menu.categories[1]?.items[0]).toMatchObject({ kind: 'bebida', priceCents: 150 })
  })

  it('refuses an extra without a price', () => {
    const broken: MenuCategoryRow = {
      ...sushi,
      menu_items: [item({ type: 'extra', price_cents: null })],
    }
    expect(() => toMenu([broken])).toThrow(MenuDataError)
  })

  it('does not reorder the input it was given', () => {
    const input = [bebidas, sushi]
    toMenu(input)
    expect(input.map((c) => c.slug)).toEqual(['bebidas', 'sushi-sashimi'])
    expect(sushi.menu_items.map((i) => i.id)).toEqual(['s2', 's1'])
  })
})

describe('formatPrice', () => {
  it('formats cents as pt-PT euros', () => {
    expect(formatPrice(890)).toBe('8,90 €')
    expect(formatPrice(1790)).toBe('17,90 €')
    expect(formatPrice(0)).toBe('0,00 €')
  })
})
