import Image from 'next/image'

import { DividerList, DividerRow } from '@/components/ui/divider-row'
import { TextLink } from '@/components/ui/text-link'
import { home } from '@/content/home'
import { directionsUrl, formatHours, restaurant } from '@/content/restaurant'

import { RiseText } from '@/components/reveal/rise-text'
import { stagger } from '@/components/reveal/stagger'

/**
 * Horário e localização · Figma 37:535 (desktop) / 24:279 (mobile). The map panel waits for the
 * map asset (tech-debt #3); phones show the entrance photo instead, as drawn. Reveal: heading only
 * (motion-spec §3 row 9).
 */
const t = home.horario

export function Horario() {
  const address = `${restaurant.address.street}, ${restaurant.address.postcode} ${restaurant.address.city}`
  return (
    <section
      data-reveal
      aria-labelledby="home-horario-title"
      className="border-t border-border-subtle px-6 pt-22 pb-30 md:px-12 lg:px-20 lg:py-24 wide:py-36"
    >
      <div className="mx-auto flex max-w-320 flex-col gap-4 lg:grid lg:grid-cols-[600fr_584fr] lg:items-center lg:gap-12 wide:gap-24">
        <div className="flex flex-col">
          <p className="reveal-left text-overline text-brand-gold-text" style={stagger(0)}>
            {t.overline}
          </p>
          <h2
            id="home-horario-title"
            className="mt-3.5 font-serif text-mobile-h1 text-fg lg:mt-6 lg:text-h1"
          >
            {/* Each word is its own inline block, so "conhecer-nos." never breaks at the hyphen. */}
            <RiseText lines={[t.title]} />
          </h2>
          <DividerList className="reveal-list-left mt-8 lg:mt-12" style={stagger(1)}>
            <DividerRow label={t.labels.lunch}>{formatHours(restaurant.hours.lunch)}</DividerRow>
            <DividerRow label={t.labels.dinner}>{formatHours(restaurant.hours.dinner)}</DividerRow>
            <DividerRow label={t.labels.address}>
              {restaurant.address.street}
              <br />
              {restaurant.address.postcode} {restaurant.address.city}
            </DividerRow>
            <DividerRow label={t.labels.contact}>
              {restaurant.phone.display} · {restaurant.instagram.handle}
            </DividerRow>
          </DividerList>
          <div
            className="reveal-up relative mt-6 h-60 w-full overflow-hidden rounded-md lg:hidden"
            style={stagger(3)}
          >
            <Image
              src="/images/home/horario-entrada.jpg"
              alt={t.entranceAlt}
              fill
              sizes="(min-width: 768px) 600px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="reveal-left mt-6 flex flex-wrap gap-10 lg:mt-8" style={stagger(5)}>
            <TextLink href={directionsUrl} outbound target="_blank">
              {t.directions}
            </TextLink>
            <TextLink href={`tel:${restaurant.phone.tel}`} outbound>
              {t.call}
            </TextLink>
          </div>
          <p className="reveal-left mt-5 text-caption text-fg-muted" style={stagger(6)}>
            {t.closingDays}
          </p>
        </div>
        <div
          style={stagger(2)}
          className="reveal-right hidden aspect-[584/697] w-full items-center justify-center border border-border-subtle bg-surface p-8 text-center lg:flex"
        >
          <p className="text-caption text-fg-muted">
            {t.mapPlaceholder}
            <br />
            {address}
          </p>
        </div>
      </div>
    </section>
  )
}
