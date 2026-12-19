import { cardapio } from '@/content/cardapio'
import { cn } from '@/lib/cn'

import { formatPrice, type MenuItem } from '../menu'

/**
 * Menu row · Figma 102:504 (read-only website row). Included dishes say "Incluído"; extras and
 * drinks carry the small gold-outlined tag and their price. The whole row opens the dish view.
 */
const t = cardapio.row

export function PriceTag({ item }: { item: MenuItem }) {
  if (item.kind === 'incluido') {
    return <span className="shrink-0 text-fg-muted text-body-s">{t.included}</span>
  }
  return (
    <span className="flex shrink-0 items-center gap-2">
      <span className="rounded-xs border border-brand-gold px-2 py-0.75 text-overline text-brand-gold-text">
        {item.kind === 'extra' ? t.extra : t.drink}
      </span>
      <span className="text-fg tabular-nums text-body-m">
        {item.kind === 'extra' ? '+ ' : ''}
        {formatPrice(item.priceCents)}
      </span>
    </span>
  )
}

export function MenuRow({
  item,
  onOpen,
}: {
  item: MenuItem
  onOpen: (trigger: HTMLButtonElement) => void
}) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={(event) => {
        onOpen(event.currentTarget)
      }}
      className="group flex w-full items-start gap-6 py-5 text-left pin:py-4 pin-short:py-3.5"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-fg underline-offset-4 text-dish group-hover:underline">
          {item.name}
          <span className="sr-only"> · {t.open}</span>
        </span>
        {item.description && <span className="text-fg-muted text-body-s">{item.description}</span>}
        {!item.isAvailable && (
          <span className="text-caption text-status-full">{t.unavailable}</span>
        )}
      </span>
      <span className={cn('pt-1', !item.isAvailable && 'opacity-60')}>
        <PriceTag item={item} />
      </span>
    </button>
  )
}
