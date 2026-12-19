/**
 * Rodízio prices: the single source for every page (decisions log 11–12 Dec, confirmed by the
 * client). Integer cents; format with formatPrice() from @/features/cardapio/menu.
 */
export const prices = {
  lunchCents: 1390,
  dinnerCents: 1790,
  childCents: 890, // children 5–9
} as const
