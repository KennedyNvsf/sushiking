import { MapPin } from 'lucide-react'
import Link from 'next/link'

import { stagger } from '@/components/reveal/stagger'
import { Button } from '@/components/ui/button'
import { DividerList, DividerRow } from '@/components/ui/divider-row'
import { TextLink } from '@/components/ui/text-link'
import { contactos } from '@/content/contactos'
import { directionsUrl, formatHours, restaurant } from '@/content/restaurant'

/**
 * Contactos · details (Figma 93:206 desktop / 93:352 mobile): the H1, the facts as divider rows,
 * Reservar mesa (the one primary action), Ligar and Obter direções (outbound, with the arrow), and
 * the map slot. The map image is not supplied yet (tech-debt #3), so the slot shows the address
 * and the directions link instead of an empty box. The copy comes in from the left, the map from
 * the right.
 */
const t = contactos.intro
const { address } = restaurant

export function ContactDetails() {
  return (
    <section
      data-reveal
      aria-labelledby="contactos-title"
      className="px-6 pt-10 pb-22 md:px-12 lg:px-20 lg:pt-24 lg:pb-36"
    >
      <div className="mx-auto flex max-w-320 flex-col gap-12 lg:grid lg:grid-cols-[600fr_584fr] lg:items-center lg:gap-12 wide:gap-24">
        <div className="flex flex-col">
          <p className="reveal-left text-overline text-brand-gold-text" style={stagger(0)}>
            {t.overline}
          </p>
          <h1
            id="contactos-title"
            className="reveal-left mt-4 font-serif text-mobile-h1 text-fg lg:mt-6 lg:text-display-l"
            style={stagger(1)}
          >
            {t.title}
          </h1>
          <p
            className="reveal-left mt-4 max-w-120 text-fg-muted text-body-m lg:mt-6 lg:text-body-l"
            style={stagger(2)}
          >
            {t.lead}
          </p>
          <DividerList className="reveal-left mt-8 lg:mt-12" style={stagger(3)}>
            <DividerRow label={t.rows.phone}>
              <span className="tabular-nums">{restaurant.phone.display}</span>
            </DividerRow>
            <DividerRow label={t.rows.address}>
              {address.street}
              <br />
              {address.postcode} {address.city}
            </DividerRow>
            <DividerRow label={t.rows.lunch}>
              <span className="tabular-nums">{formatHours(restaurant.hours.lunch)}</span>
            </DividerRow>
            <DividerRow label={t.rows.dinner}>
              <span className="tabular-nums">{formatHours(restaurant.hours.dinner)}</span>
            </DividerRow>
            <DividerRow label={t.rows.instagram}>
              <a
                href={restaurant.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-4 hover:underline"
              >
                {restaurant.instagram.handle}
                <span className="sr-only"> (abre noutro separador)</span>
              </a>
            </DividerRow>
            <DividerRow label={t.rows.takeaway}>{t.takeaway}</DividerRow>
          </DividerList>
          <div
            className="reveal-left mt-8 flex flex-col items-stretch gap-6 md:flex-row md:items-center md:gap-8"
            style={stagger(4)}
          >
            <Button asChild>
              <Link href={t.primary.href}>{t.primary.label}</Link>
            </Button>
            <div className="flex items-center gap-8">
              <TextLink href={`tel:${restaurant.phone.tel}`} outbound>
                {t.call}
              </TextLink>
              <TextLink href={directionsUrl} outbound target="_blank">
                {t.directions}
              </TextLink>
            </div>
          </div>
          <p className="reveal-left mt-5 text-caption text-fg-muted" style={stagger(5)}>
            {t.note}
          </p>
        </div>

        <div
          className="reveal-right flex aspect-[342/300] w-full flex-col items-center justify-center gap-4 border border-border-subtle bg-surface p-8 text-center md:aspect-[16/9] lg:aspect-[584/697]"
          style={stagger(2)}
        >
          <MapPin aria-hidden="true" className="size-6 text-brand-gold-text" />
          <p className="text-overline text-fg-muted">{t.mapLabel}</p>
          <p className="text-fg text-body-l">
            {address.street}
            <br />
            {address.postcode} {address.city}
          </p>
          <p className="max-w-70 text-caption text-fg-muted">{t.mapPending}</p>
        </div>
      </div>
    </section>
  )
}
