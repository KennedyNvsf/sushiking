import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'

import { createPublicClient } from '@/lib/supabase/public'

import { MenuDataError, toMenu, type Menu } from './menu'

/** Cache tag for the public menu. After a menu change: `updateTag(MENU_CACHE_TAG)` in the action. */
export const MENU_CACHE_TAG = 'menu'

const MENU_SELECT =
  // `as const` lets supabase-js infer the row type from the select string (checked against menu.ts).
  'id, slug, name, description, position, menu_items (id, name, description, type, price_cents, photo_path, is_available, position)' as const

/**
 * The whole public menu for the website (/cardapio, Home teaser): cached, so those pages stay
 * static. Not for the QR app: guests need live availability, so ordering reads uncached (#13).
 */
export async function getMenu(): Promise<Menu> {
  'use cache'
  cacheTag(MENU_CACHE_TAG)
  cacheLife('hours')

  const { data, error } = await createPublicClient()
    .from('menu_categories')
    .select(MENU_SELECT)
    .order('position')

  if (error) throw new MenuDataError(`Could not load the menu: ${error.message}`)
  return toMenu(data)
}
