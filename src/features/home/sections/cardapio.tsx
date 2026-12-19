import Image from 'next/image'
import Link from 'next/link'

import { TextLink } from '@/components/ui/text-link'
import { home } from '@/content/home'
import { formatPrice } from '@/features/cardapio/menu'
import { cn } from '@/lib/cn'

/**
 * O cardápio teaser · Figma 36:414 (desktop) / 41:608 (mobile). Static: the category index links
 * into /cardapio#<slug> (#7) and one booklet page shows example dishes. The pinned, page-turning
 * booklet is motion-spec §4 (#18). Below 1440 px only the dish page shows.
 */
const t = home.cardapio

function DishPage({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col rounded-xs bg-surface px-9 pt-10 pb-7', className)}>
      <p className="flex items-baseline gap-3 font-serif text-h3">
        <span className="text-brand-gold-text">{t.page.number}</span>
        <span className="text-fg">{t.page.name}</span>
      </p>
      <ul className="mt-5">
        {t.page.dishes.map((dish) => (
          <li
            key={dish.name}
            className="flex flex-col gap-0.5 border-t border-border-subtle py-2.75"
          >
            <span className="flex items-center justify-between gap-3">
              <span className="text-fg text-body-m">{dish.name}</span>
              {dish.extraCents === null ? (
                <span className="text-caption text-fg-muted">{t.included}</span>
              ) : (
                <span className="flex items-center gap-1.5 rounded-xs border border-brand-gold px-2 py-0.75">
                  <span className="text-overline text-brand-gold-text">{t.extra}</span>
                  <span className="text-caption text-fg tabular-nums">
                    + {formatPrice(dish.extraCents)}
                  </span>
                </span>
              )}
            </span>
            <span className="text-caption text-fg-muted">{dish.note}</span>
          </li>
        ))}
      </ul>
      <p className="mt-auto flex justify-between pt-6 text-caption text-fg-muted">
        <span className="text-overline">{t.page.footer}</span>
        <span>{t.page.pageNumber}</span>
      </p>
    </div>
  )
}

export function Cardapio() {
  return (
    <section
      aria-labelledby="home-cardapio-title"
      className="px-6 py-22 md:px-12 lg:px-20 lg:py-24 wide:py-40"
    >
      <div className="mx-auto flex max-w-320 flex-col gap-7 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 wide:grid-cols-[440fr_784fr] wide:gap-24">
        <div className="flex flex-col gap-7">
          <p className="text-overline text-brand-gold-text">{t.overline}</p>
          <h2 id="home-cardapio-title" className="font-serif text-mobile-h1 text-fg lg:text-h1">
            {t.title}
          </h2>
          <p className="max-w-105 text-fg-muted text-body-m lg:text-body-l">{t.leadDesktop}</p>
          <nav aria-label={t.overline}>
            <ul className="grid grid-cols-2 gap-x-8">
              {t.categories.map((category, index) => {
                const active = category.slug === t.activeSlug
                return (
                  <li key={category.slug}>
                    <Link
                      href={`/cardapio#${category.slug}`}
                      className={cn(
                        'flex min-h-11 items-center gap-3 border-t border-border-subtle py-3 transition-opacity duration-(--dur-fast) ease-out hover:opacity-70',
                        active ? 'text-fg' : 'text-fg-muted',
                      )}
                    >
                      {active && <span aria-hidden="true" className="h-0.5 w-4 bg-brand-gold" />}
                      <span className={cn('text-caption', active && 'text-brand-gold-text')}>
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="text-label">{category.name}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          <TextLink href={t.link.href} className="self-start">
            {t.link.label}
          </TextLink>
        </div>

        {/* Below 1440 px: the dish page on its own. */}
        <div className="flex w-full flex-col gap-2 md:max-w-98 lg:justify-self-center wide:hidden">
          <DishPage className="border border-border-subtle" />
          <p className="text-caption text-fg-muted">{t.disclaimer}</p>
        </div>

        {/* 1440 px: the open booklet (Figma 36:450). */}
        <div className="relative hidden h-155 w-196 wide:-mr-10 wide:block">
          {[101, 100, 99].map((left, index) => (
            <div
              key={left}
              aria-hidden="true"
              className={cn(
                'absolute h-145 w-98 rounded-xs border border-border-subtle bg-surface',
                index === 0
                  ? 'top-6.5 left-101'
                  : index === 1
                    ? 'top-6 left-100'
                    : 'top-5.5 left-99',
              )}
            />
          ))}
          <figure className="absolute top-5 left-0 h-145 w-98 overflow-hidden rounded-xs shadow-booklet">
            <Image
              src="/images/home/cardapio-uramaki-aburi.jpg"
              alt={t.photoAlt}
              fill
              sizes="392px"
              className="object-cover"
            />
            <figcaption className="absolute inset-x-0 bottom-0 h-14 bg-linear-to-b from-transparent to-black/55 px-5 pt-6 text-caption text-paper-0">
              {t.photoCaption}
            </figcaption>
          </figure>
          <DishPage className="absolute top-5 left-98 h-145 w-98 shadow-booklet" />
          <div
            aria-hidden="true"
            className="absolute top-5 left-1/2 h-145 w-7 -translate-x-1/2 bg-linear-to-r from-transparent via-black/15 to-transparent"
          />
          <p className="absolute top-152 left-98 text-caption text-fg-muted">{t.disclaimer}</p>
        </div>
      </div>
    </section>
  )
}
