import { formatPrice } from '@/features/cardapio/menu'
import { cn } from '@/lib/cn'

/**
 * Price card · Figma 23:32. Prices are information: shown at once (no reveal delay), Jost Regular
 * with tabular numbers (text-price-xl).
 */
type PriceCardProps = {
  /** Overline, e.g. "Almoço · 12:00 – 15:00". */
  label: string
  priceCents: number
  perPerson: string
  note: string
  className?: string
}

export function PriceCard({ label, priceCents, perPerson, note, className }: PriceCardProps) {
  return (
    <div
      className={cn(
        // Tablets (Home Rodízio beside the photo): tighter, so the two cards don't outweigh it.
        'flex flex-col gap-4 rounded-md border border-border-subtle bg-surface p-8 md:gap-3 md:p-6 lg:gap-4 lg:p-8',
        className,
      )}
    >
      <p className="text-overline text-brand-gold-text">{label}</p>
      <p className="text-price-xl text-fg md:text-price-lead lg:text-price-xl">
        {formatPrice(priceCents)}
      </p>
      <p className="text-fg-muted text-body-m">{perPerson}</p>
      <div aria-hidden="true" className="h-px w-full bg-border-subtle" />
      <p className="text-fg-muted text-body-s">{note}</p>
    </div>
  )
}
