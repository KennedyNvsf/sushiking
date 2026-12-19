import Image from 'next/image'

import { PriceCard } from '@/components/site/price-card'
import { MaskIcon } from '@/components/ui/mask-icon'
import { home } from '@/content/home'
import { prices } from '@/content/prices'
import { formatHours, restaurant } from '@/content/restaurant'

import { stagger } from '@/components/reveal/stagger'

/**
 * Preços · Figma 35:427 (desktop) / 24:172 (mobile). Tablets use the desktop split (lead, 20 Dec):
 * photo left in the wider column, filling the height of the copy and the two compact cards stacked
 * on the right, so both sides balance. Reveal (lead, 19 Dec): the photo fades
 * in and the right column slides in from the right, staggered.
 */
const t = home.precos

export function Precos() {
  return (
    <section
      data-reveal
      aria-labelledby="home-precos-title"
      className="px-6 pt-22 pb-6 md:px-12 md:py-22 lg:px-20 lg:py-24 wide:py-36"
    >
      <div className="mx-auto flex max-w-320 flex-col gap-7 md:grid md:grid-cols-[11fr_9fr] md:items-stretch md:gap-8 lg:grid-cols-[560fr_624fr] lg:items-center lg:gap-12 wide:gap-24">
        <div className="reveal-fade-in relative order-3 aspect-[7/8] w-full md:order-none md:aspect-auto md:h-full md:min-h-120 lg:aspect-[7/8] lg:h-auto lg:min-h-0">
          <Image
            src="/images/home/precos-mesa-cerejeira.jpg"
            alt={t.photoAlt}
            fill
            sizes="(min-width: 1440px) 560px, (min-width: 1024px) 42vw, (min-width: 768px) 55vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="contents md:flex md:min-w-0 md:flex-col md:gap-6 lg:gap-7">
          <div
            className="reveal-right order-1 flex flex-col gap-3.5 md:order-none lg:gap-7"
            style={stagger(1)}
          >
            <MaskIcon src="/ui/ring.svg" className="size-6 text-brand-gold lg:size-7" />
            <p className="text-overline text-brand-gold-text">{t.overline}</p>
            <h2 id="home-precos-title" className="font-serif text-mobile-h1 text-fg lg:text-h1">
              {t.title}
            </h2>
          </div>
          <p
            style={stagger(2)}
            className="reveal-right order-2 max-w-130 text-fg-muted text-body-m md:order-none lg:text-body-l"
          >
            <span className="lg:hidden">{t.leadMobile}</span>
            <span className="hidden lg:inline">{t.leadDesktop}</span>
          </p>
          <div
            style={stagger(3)}
            className="reveal-right order-4 grid gap-7 md:order-none md:gap-4 lg:gap-7 wide:grid-cols-2"
          >
            <PriceCard
              label={`${home.hero.rail.lunch} · ${formatHours(restaurant.hours.lunch)}`}
              priceCents={prices.lunchCents}
              perPerson={t.perPerson}
              note={t.cardNote}
            />
            <PriceCard
              label={`${home.hero.rail.dinner} · ${formatHours(restaurant.hours.dinner)}`}
              priceCents={prices.dinnerCents}
              perPerson={t.perPerson}
              note={t.cardNote}
            />
          </div>
          <dl className="reveal-right hidden gap-8 xl:flex" style={stagger(4)}>
            {[t.included, t.extra].map((row) => (
              <div key={row.label} className="flex max-w-65 flex-1 flex-col gap-1">
                <dt className="text-overline text-fg-muted">{row.label}</dt>
                <dd className="text-fg text-body-s">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
