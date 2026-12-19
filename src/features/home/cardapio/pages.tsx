import Image from 'next/image'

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
        <span>{index * 2 + 3}</span>
      </p>
    </div>
  )
}

export function PhotoPage({
  page,
  className,
  eager = false,
}: {
  page: BookletPage
  className?: string
  eager?: boolean
}) {
  return (
    <figure className={cn('relative h-full overflow-hidden bg-ink-900', className)}>
      <Image
        src={page.photo}
        alt={page.photoAlt}
        fill
        sizes="392px"
        loading={eager ? 'eager' : 'lazy'}
        className="object-cover"
      />
      <figcaption className="absolute inset-x-0 bottom-0 h-14 bg-linear-to-b from-transparent to-black/55 px-5 pt-6 text-caption text-paper-0">
        {page.name}
      </figcaption>
    </figure>
  )
}

/** The closed booklet: the restaurant's own dark menu cover with emblem, wordmark and printed index. */
export function CoverPage({ className }: { className?: string }) {
  return (
    <div data-section="dark" className={cn('relative h-full bg-ink-900!', className)}>
      <Image
        src="/brand/lockup-emblem.svg"
        alt=""
        width={96}
        height={110}
        className="absolute top-24 left-37 h-27.5 w-24"
      />
      <Image
        src="/brand/lockup-wordmark.svg"
        alt=""
        width={200}
        height={46}
        className="absolute top-57.5 left-24 h-11.5 w-50"
      />
      <p className="absolute inset-x-0 top-75 text-center text-overline text-brand-gold-text">
        {t.cover.label}
      </p>
      <div className="absolute inset-x-10 top-87.5 h-px bg-border-subtle" />
      <ol className="absolute top-94 left-10 grid grid-cols-[170px_1fr] gap-y-3.5 text-overline text-brand-gold-text">
        {PAGES.map((page, index) => (
          <li key={page.slug}>
            {pageNumber(index)} {page.name.toUpperCase()}
          </li>
        ))}
      </ol>
    </div>
  )
}
