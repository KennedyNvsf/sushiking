import type { Database } from '@/lib/supabase/database.types'

/**
 * Menu domain types and mapping (ticket #6). Pure: no I/O, unit-tested in menu.test.ts.
 * Fetching lives in ./queries.ts.
 */

type CategoryRow = Pick<
  Database['public']['Tables']['menu_categories']['Row'],
  'id' | 'slug' | 'name' | 'description' | 'position'
>
type ItemRow = Pick<
  Database['public']['Tables']['menu_items']['Row'],
  | 'id'
  | 'name'
  | 'description'
  | 'type'
  | 'price_cents'
  | 'photo_path'
  | 'is_available'
  | 'position'
>
export type MenuCategoryRow = CategoryRow & { menu_items: ItemRow[] }

type MenuItemBase = {
  id: string
  name: string
  description: string | null
  photoPath: string | null
  isAvailable: boolean
}

/** Included dishes have no price; extras are charged on top; drinks go to the till, not the kitchen. */
export type MenuItem =
  | (MenuItemBase & { kind: 'incluido' })
  | (MenuItemBase & { kind: 'extra'; priceCents: number })
  | (MenuItemBase & { kind: 'bebida'; priceCents: number })

export type MenuCategory = {
  id: string
  slug: string
  name: string
  description: string | null
  items: MenuItem[]
}

export type Menu = { categories: MenuCategory[] }

export class MenuDataError extends Error {
  override name = 'MenuDataError'
}

function toMenuItem(row: ItemRow): MenuItem {
  const base: MenuItemBase = {
    id: row.id,
    name: row.name,
    description: row.description,
    photoPath: row.photo_path,
    isAvailable: row.is_available,
  }
  if (row.type === 'incluido') return { ...base, kind: 'incluido' }
  // The database enforces a price for extras and drinks (menu_items_price_matches_type).
  if (row.price_cents === null) {
    throw new MenuDataError(`Menu item ${row.id} (${row.type}) has no price`)
  }
  return { ...base, kind: row.type, priceCents: row.price_cents }
}

const byPosition = <T extends { position: number }>(a: T, b: T) => a.position - b.position

/** Orders categories and items by position, and turns rows into the domain shape. */
export function toMenu(rows: readonly MenuCategoryRow[]): Menu {
  return {
    categories: [...rows].sort(byPosition).map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      items: [...row.menu_items].sort(byPosition).map(toMenuItem),
    })),
  }
}

const euros = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' })

/** 890 → "8,90 €" (pt-PT). Prices are shown in Jost Regular with tabular numbers. */
export function formatPrice(cents: number): string {
  return euros.format(cents / 100)
}
