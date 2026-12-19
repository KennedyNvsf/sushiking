import type { Metadata } from 'next'

import { cardapio } from '@/content/cardapio'
import { getMenu } from '@/features/cardapio/queries'
import { MenuStage } from '@/features/cardapio/stage/menu-stage'

export const metadata: Metadata = {
  title: cardapio.meta.title,
  description: cardapio.meta.description,
}

/**
 * Cardápio · Figma 103:480 (desktop) / 103:850 (mobile). Static: the menu comes from getMenu()
 * (cached, tag "menu", revalidated hourly and on menu changes), so the page prerenders at build.
 */
export default async function CardapioPage() {
  const menu = await getMenu()
  return <MenuStage menu={menu} />
}
