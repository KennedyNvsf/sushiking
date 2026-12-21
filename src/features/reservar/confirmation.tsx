'use client'

import { motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { DividerList } from '@/components/ui/divider-row'
import { TextLink } from '@/components/ui/text-link'
import { reservar } from '@/content/reservar'
import { directionsUrl, restaurant } from '@/content/restaurant'
import { cn } from '@/lib/cn'
import { lisbonDayLabel, lisbonTime } from '@/lib/time/lisbon'

import { bookingIcs } from './calendar'
import { manageLink } from './manage-link'
import type { Service } from './slots'

/**
 * Confirmado (Figma 97:483 desktop, 27:261 mobile sheet). The gold ring draws around the check
 * (700 ms), then the details stagger in 50 ms apart (motion-spec §5); reduced motion shows it all
 * at once. The manage link carries the token shown only here, so the screen says to keep it.
 */
const t = reservar.confirmado

export type Booked = {
  code: string
  manageToken: string
  arrivalAt: string
  partySize: number
  name: string
  service: Service
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const

export function RingCheck({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const reduced = useReducedMotion() ?? false
  const draw = reduced
    ? { initial: false as const, animate: { pathLength: 1 } }
    : { initial: { pathLength: 0 }, animate: { pathLength: 1 } }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className={cn('text-brand-gold', size === 'lg' ? 'size-24' : 'size-12')}
      fill="none"
      stroke="currentColor"
      strokeWidth={size === 'lg' ? 1.5 : 1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <motion.circle
        cx="24"
        cy="24"
        r="22"
        {...draw}
        transition={{ duration: 0.7, ease: [0.77, 0, 0.175, 1] }}
      />
      <motion.path
        d="M15 24.5 L21.5 31 L33 18"
        className="text-brand-gold-text"
        {...draw}
        transition={{ duration: 0.3, ease: EASE_OUT, delay: reduced ? 0 : 0.55 }}
      />
    </svg>
  )
}

function useRise() {
  const reduced = useReducedMotion() ?? false
  return (i: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.32, ease: EASE_OUT, delay: 0.7 + i * 0.05 },
        }
}

function downloadIcs(booking: Booked) {
  const address = `${restaurant.address.street}, ${restaurant.address.postcode} ${restaurant.address.city}`
  const ics = bookingIcs({
    code: booking.code,
    arrivalAt: booking.arrivalAt,
    title: t.calendarTitle,
    location: address,
    description: `${t.rows.code}: ${booking.code} · ${reservar.hora.party(booking.partySize)}`,
  })
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `sushi-king-${booking.code}.ics`
  link.click()
  setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
}

const firstName = (name: string) => name.split(/\s+/)[0] ?? name

/** Desktop: the left column (ring, heading, links). */
export function ConfirmationIntro({
  booking,
  headingLevel = 'h1',
}: {
  booking: Booked
  /** h2 only in the /dev/reservar showcase, where the flow above already has the page's H1. */
  headingLevel?: 'h1' | 'h2'
}) {
  const Heading = headingLevel === 'h1' ? motion.h1 : motion.h2
  const rise = useRise()
  return (
    <div className="flex flex-col">
      <RingCheck />
      <motion.p {...rise(0)} className="mt-5 text-overline text-brand-gold-text">
        {t.overline}
      </motion.p>
      <Heading
        {...rise(1)}
        id={headingLevel === 'h1' ? 'reservar-title' : undefined}
        tabIndex={-1}
        className="mt-5 font-serif text-mobile-h1 text-fg focus-visible:outline-none lg:text-display-l"
      >
        {t.title}
      </Heading>
      <motion.p {...rise(2)} className="mt-5 text-fg-muted text-body-l">
        {t.lead(firstName(booking.name))}
      </motion.p>
      <motion.div {...rise(3)} className="mt-8 flex flex-wrap items-center gap-7">
        <button
          type="button"
          onClick={() => {
            downloadIcs(booking)
          }}
          className="border-b border-fg pb-1 text-label text-fg transition-opacity duration-(--dur-fast) ease-out hover:opacity-70"
        >
          {t.calendar}
        </button>
        <TextLink href={directionsUrl} outbound target="_blank">
          {t.directions}
        </TextLink>
      </motion.div>
    </div>
  )
}

/** Desktop: the right column (booking rows, hold note, manage link). */
export function ConfirmationDetails({ booking }: { booking: Booked }) {
  const rise = useRise()
  const rows = [
    [
      t.rows.code,
      <span key="c" className="tracking-widest tabular-nums">
        {booking.code}
      </span>,
    ],
    [t.rows.day, `Hoje, ${lisbonDayLabel(booking.arrivalAt)}`],
    [
      t.rows.time,
      `${lisbonTime(booking.arrivalAt)} · ${reservar.hora.services[booking.service].toLowerCase()}`,
    ],
    [t.rows.party, String(booking.partySize)],
    [t.rows.name, booking.name],
    [t.rows.address, `${restaurant.address.street}, ${restaurant.address.city}`],
  ] as const
  return (
    <div className="flex flex-col">
      <DividerList className="border-t border-border-subtle">
        {rows.map(([label, value], i) => (
          // The animated element is the row itself (dl > div > dt + dd), same markup as DividerRow.
          <motion.div
            key={label}
            {...rise(i)}
            className={cn('flex items-start gap-6 py-5', i > 0 && 'border-t border-border-subtle')}
          >
            <dt className="w-30 shrink-0 text-overline text-fg-muted">{label}</dt>
            <dd className="min-w-0 flex-1 text-fg text-body-l">{value}</dd>
          </motion.div>
        ))}
      </DividerList>
      <motion.p {...rise(rows.length)} className="mt-6 text-fg-muted text-body-m">
        {t.hold}
      </motion.p>
      <motion.div {...rise(rows.length + 1)} className="mt-4 flex flex-col items-start gap-2">
        <TextLink href={manageLink(booking.manageToken)}>{t.manage}</TextLink>
        <p className="text-caption text-fg-muted">{t.manageHint}</p>
      </motion.div>
    </div>
  )
}

/** Mobile: the whole confirmation inside the sheet (Figma 27:261). */
export function ConfirmationSheet({ booking }: { booking: Booked }) {
  const rise = useRise()
  const rows = [
    [t.rows.code, booking.code],
    [t.rows.day, `Hoje, ${lisbonDayLabel(booking.arrivalAt)}`],
    [t.rows.time, lisbonTime(booking.arrivalAt)],
    [t.rows.party, String(booking.partySize)],
  ] as const
  return (
    <div className="flex flex-col items-center text-center">
      <RingCheck size="lg" />
      <motion.h2
        {...rise(0)}
        id="reservar-title"
        tabIndex={-1}
        className="mt-6 font-serif text-mobile-h1 text-fg focus-visible:outline-none"
      >
        {t.title}
      </motion.h2>
      <motion.p {...rise(1)} className="mt-3 text-fg-muted text-body-m">
        {t.lead(firstName(booking.name))}
      </motion.p>
      <motion.dl {...rise(2)} className="mt-6 w-full rounded-md bg-canvas px-5 py-2 text-left">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between py-3">
            <dt className="text-fg-muted text-body-s">{label}</dt>
            <dd
              className={cn(
                'text-label text-fg tabular-nums',
                label === t.rows.code && 'tracking-widest',
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </motion.dl>
      <motion.p {...rise(3)} className="mt-4 text-left text-caption text-fg-muted">
        {t.hold}
      </motion.p>
      <motion.div {...rise(4)} className="mt-6 flex w-full flex-col items-center gap-5">
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => {
            downloadIcs(booking)
          }}
        >
          {t.calendar}
        </Button>
        <Link
          href={manageLink(booking.manageToken)}
          className="text-label text-link underline-offset-4 hover:underline"
        >
          {t.manage}
        </Link>
        <p className="text-caption text-fg-muted">{t.manageHint}</p>
      </motion.div>
    </div>
  )
}
