import Link from 'next/link'

import { stagger } from '@/components/reveal/stagger'
import { Button } from '@/components/ui/button'
import { TextLink } from '@/components/ui/text-link'
import { precos } from '@/content/precos'
import { prices } from '@/content/prices'
import { formatHours, restaurant } from '@/content/restaurant'
import { formatPrice } from '@/features/cardapio/menu'

import { RodizioVideo } from './rodizio-video'

/**
 * Preços · intro (Figma 118:721 desktop / 118:854 mobile): both prices with their hours, the two
 * actions and the muted video. The copy slides in from the left, the video from the right.
 */
const t = precos.intro

function Price({
  label,
  hours,
  cents,
  first = false,
}: {
  label: string
  hours: string
  cents: number
  first?: boolean
}) {
  return (
    <div
      className={
        first
          ? 'flex flex-col gap-1 pr-6 lg:gap-1.5 lg:pr-8'
          : 'flex flex-col gap-1 border-l border-border-subtle pl-6 lg:gap-1.5 lg:px-8'
      }
    >
      <dt className="text-overline text-fg-muted">
        {label}
        <span className="hidden lg:inline"> · {hours}</span>
      </dt>
      <dd className="text-mobile-price-lead text-fg lg:text-price-lead">{formatPrice(cents)}</dd>
    </div>
  )
}

export function PrecosIntro() {
  return (
    <section
      data-reveal
      aria-labelledby="precos-title"
      className="px-6 pt-10 pb-22 md:px-12 lg:px-20 lg:pt-24 lg:pb-36"
    >
      <div className="mx-auto flex max-w-320 flex-col lg:grid lg:grid-cols-[600fr_584fr] lg:items-center lg:gap-12 wide:gap-24">
        <div className="flex flex-col">
          <p className="reveal-left text-overline text-brand-gold-text" style={stagger(0)}>
            {t.overline}
          </p>
          <h1
            id="precos-title"
            className="reveal-left mt-4 font-serif text-mobile-h1 text-fg lg:mt-6 lg:text-display-l"
            style={stagger(1)}
          >
            {t.title[0]}
            <br />
            {t.title[1]}
          </h1>
          <p
            className="reveal-left mt-4 max-w-120 text-fg-muted text-body-m lg:mt-6 lg:text-body-l"
            style={stagger(2)}
          >
            {t.lead}
          </p>
          <dl
            className="reveal-left mt-6 flex items-start whitespace-nowrap lg:mt-12"
            style={stagger(3)}
          >
            <Price
              label={t.lunch}
              hours={formatHours(restaurant.hours.lunch)}
              cents={prices.lunchCents}
              first
            />
            <Price
              label={t.dinner}
              hours={formatHours(restaurant.hours.dinner)}
              cents={prices.dinnerCents}
            />
          </dl>
          <div
            className="reveal-left mt-6 flex flex-col items-start gap-5 lg:mt-8 lg:flex-row lg:items-center lg:gap-8"
            style={stagger(4)}
          >
            <Button asChild className="w-full lg:w-auto">
              <Link href={t.primary.href}>{t.primary.label}</Link>
            </Button>
            <TextLink href={t.secondary.href}>{t.secondary.label}</TextLink>
          </div>
          <p className="reveal-left mt-3 text-caption text-fg-muted lg:mt-5" style={stagger(5)}>
            {t.note}
          </p>
        </div>
        <div className="reveal-right mt-8 lg:mt-0" style={stagger(2)}>
          <RodizioVideo className="aspect-[342/420] w-full md:max-w-150 lg:aspect-[584/697] lg:max-w-none" />
        </div>
      </div>
    </section>
  )
}
