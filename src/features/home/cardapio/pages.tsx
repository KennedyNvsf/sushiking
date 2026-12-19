import { home } from '@/content/home'
import { formatPrice } from '@/features/cardapio/menu'
import { cn } from '@/lib/cn'

/** The faces of the Home menu booklet (Figma 36:450, storyboard 40:489), shared by every layout. */
const t = home.cardapio
export type BookletPage = (typeof t.pages)[number]
export const PAGES = t.pages
export const pageNumber = (index: number) => String(index + 1).padStart(2, '0')

export function DishPage({
  page,
  index,
  className,
}: {
  page: BookletPage
  index: number
  className?: string
}) {
  return (
    <div className={cn('flex h-full flex-col bg-surface px-9 pt-10 pb-7', className)}>
      <p className="flex items-baseline gap-3 font-serif text-h3">
        <span className="text-brand-gold-text">{pageNumber(index)}</span>
        <span className="text-fg">{page.name}</span>
      </p>
      <ul className="mt-5">
        {page.dishes.map((dish) => (
          <li
            key={dish.name}
            className="flex flex-col gap-0.5 border-t border-border-subtle py-2.75"
          >
            <span className="flex items-center justify-between gap-3">
              <span className="text-fg text-body-m">{dish.name}</span>
              {dish.kind === 'incluido' ? (
                <span className="shrink-0 text-caption text-fg-muted">{t.included}</span>
              ) : (
                <span className="flex shrink-0 items-center gap-1.5 rounded-xs border border-brand-gold px-2 py-0.75">
                  <span className="text-overline text-brand-gold-text">
                    {dish.kind === 'extra' ? t.extra : t.drink}
                  </span>
                  <span className="text-caption text-fg tabular-nums">
                    {dish.kind === 'extra' ? '+ ' : ''}
                    {formatPrice(t.examplePriceCents)}
                  </span>
                </span>
              )}
            </span>
            {dish.note && <span className="text-caption text-fg-muted">{dish.note}</span>}
          </li>
        ))}
      </ul>
      <p className="mt-auto flex justify-between pt-6 text-caption text-fg-muted">
        <span className="text-overline">{t.footer}</span>
        <span className="tabular-nums">
          {pageNumber(index)} / {pageNumber(PAGES.length - 1)}
        </span>
      </p>
    </div>
  )
}
