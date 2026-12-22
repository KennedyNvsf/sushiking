'use client'

import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useState, useTransition } from 'react'

import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/ui/segmented'
import { textLinkClass } from '@/components/ui/text-link'
import { notify } from '@/components/ui/toast'
import { formatHours, restaurant } from '@/content/restaurant'
import { staff } from '@/content/staff'
import { cn } from '@/lib/cn'
import { lisbonTime } from '@/lib/time/lisbon'

import type { Slot } from '../../reservar/slots'
import { useNow } from '../../reservar/use-now'
import type { StaffRole } from '../session'
import { setBookingStatus } from './actions'
import {
  actionsFor,
  currentService,
  displayStatus,
  forService,
  isInactive,
  minutesLate,
  releasedAt,
  type Service,
  type StaffAction,
  type StaffBooking,
  summarise,
} from './bookings'
import { BookingStatusTag } from './booking-status'
import { PhoneBookingForm } from './phone-booking-form'
import { useLiveBookings } from './use-live-bookings'

/**
 * Staff Reservas · Figma 137:343 (laptop) and 137:720 (tablet), ticket #17. Today's bookings for
 * one service as divider rows, with Chegou / Não veio / Desfazer as the role allows, and the
 * phone-booking form: a side panel from 1280 px, a dialog behind "+ Telefone" below. Live over
 * Realtime; every action refreshes the list at once. No motion (CLAUDE.md, staff app).
 */
const t = staff.reservas

const SAMPLE_NEXT: Record<StaffAction, StaffBooking['status']> = {
  arrive: 'seated',
  no_show: 'no_show',
  undo: 'confirmed',
}

export function ReservasScreen({
  initial,
  serverNow,
  role,
  bookableTables,
  sampleSlots,
}: {
  initial: StaffBooking[]
  serverNow: string
  role: StaffRole
  bookableTables: number
  /** Showcase only (/dev/staff-reservas): Realtime off, actions change a local copy. */
  sampleSlots?: Slot[]
}) {
  const now = useNow(serverNow)
  const sample = sampleSlots !== undefined
  const { bookings, live, refresh, replace } = useLiveBookings(initial, !sample)
  const [service, setService] = useState<Service>(() => currentService(new Date(serverNow)))
  const [phoneOpen, setPhoneOpen] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const [, startTransition] = useTransition()

  const rows = forService(bookings, service, now)
  const { active, people } = summarise(rows)

  const run = (booking: StaffBooking, action: StaffAction) => {
    if (sample) {
      replace(
        bookings.map((b) => (b.id === booking.id ? { ...b, status: SAMPLE_NEXT[action] } : b)),
      )
      setAnnouncement(`${booking.name}: ${t.actions[action]}`)
      return
    }
    setBusy(booking.id)
    startTransition(async () => {
      const result = await setBookingStatus({ id: booking.id, action })
      await refresh()
      setBusy(null)
      if (result.ok) {
        setAnnouncement(`${booking.name}: ${t.actions[action]}`)
        return
      }
      if (result.reason === 'failed') {
        notify.error(t.errors.failed, {
          label: t.errors.retry,
          onClick: () => {
            run(booking, action)
          },
        })
        return
      }
      notify.info(t.errors[result.reason])
    })
  }

  const phoneForm = (idPrefix: string, onSaved: () => void) => (
    <PhoneBookingForm
      now={now}
      version={bookings}
      idPrefix={idPrefix}
      onSaved={onSaved}
      {...(sampleSlots ? { sampleSlots } : {})}
    />
  )

  return (
    <div className="flex flex-1 items-stretch">
      <main className="min-w-0 flex-1 px-6 py-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-serif text-mobile-h2 text-fg">{t.title(t.services[service])}</h1>
            <p className="text-caption text-fg-muted">
              {t.summary(active, people, bookableTables)}
            </p>
            <p className="flex items-center gap-1.5 text-caption text-fg-muted" role="status">
              <span
                aria-hidden="true"
                className={cn(
                  'size-2 rounded-full',
                  live ? 'bg-status-available' : 'bg-status-full',
                )}
              />
              {live ? t.live : t.offline}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Segmented
              still
              label={t.serviceLabel}
              value={service}
              onValueChange={setService}
              options={(['almoco', 'jantar'] as const).map((value) => ({
                value,
                label: t.services[value],
                description: formatHours(
                  value === 'almoco' ? restaurant.hours.lunch : restaurant.hours.dinner,
                ),
              }))}
              className="w-full sm:w-65 xl:w-75"
            />
            <Button
              variant="secondary"
              className="xl:hidden"
              onClick={() => {
                setPhoneOpen(true)
              }}
            >
              {t.phone.open}
            </Button>
          </div>
        </div>

        <div className="relative mt-5 overflow-x-auto">
          <table className="w-full min-w-180 border-collapse text-left">
            <thead>
              <tr className="border-b border-border-subtle text-overline text-fg-muted">
                <th scope="col" className="w-16 py-2 pr-4 font-semibold">
                  {t.columns.time}
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  {t.columns.name}
                </th>
                <th scope="col" className="w-20 py-2 pr-4 font-semibold xl:w-24">
                  {t.columns.source}
                </th>
                <th scope="col" className="w-35 py-2 pr-4 font-semibold">
                  {t.columns.status}
                </th>
                <th scope="col" className="w-37.5 py-2 pr-4 font-semibold xl:w-50">
                  {t.columns.notes}
                </th>
                <th scope="col" className="w-40 py-2 font-semibold xl:w-50">
                  <span className="sr-only">{t.columns.actions}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="border-b border-border-subtle py-6 text-fg-muted text-body-m"
                  >
                    {t.empty}
                  </td>
                </tr>
              )}
              {rows.map((booking) => {
                const status = displayStatus(booking, now)
                const time = lisbonTime(booking.arrivalAt)
                const note =
                  booking.notes ??
                  (status === 'atrasada'
                    ? t.lateBy(minutesLate(booking, now))
                    : status === 'nao_veio'
                      ? t.released(releasedAt(booking))
                      : null)
                // Figma fades these rows to 60 %, which fails WCAG AA contrast: muted ink instead.
                const ink = isInactive(booking) ? 'text-fg-muted' : 'text-fg'
                return (
                  <tr key={booking.id} className="border-b border-border-subtle">
                    <td className={cn('py-3.5 pr-4 align-middle tabular-nums text-h4', ink)}>
                      {time}
                    </td>
                    <td className="py-3.5 pr-4 align-middle">
                      <p className={cn('text-label', ink)}>{booking.name}</p>
                      <p className="text-caption text-fg-muted">
                        {t.party(booking.partySize)}
                        {booking.tableLabel && ` · ${t.table(booking.tableLabel)}`}
                      </p>
                    </td>
                    <td className={cn('py-3.5 pr-4 align-middle text-body-s', ink)}>
                      {t.sources[booking.source]}
                    </td>
                    <td className="py-3.5 pr-4 align-middle">
                      <BookingStatusTag status={status} />
                    </td>
                    <td
                      className={cn(
                        'py-3.5 pr-4 align-middle text-body-s',
                        note ? ink : 'text-fg-muted',
                      )}
                    >
                      {note ?? '—'}
                    </td>
                    <td className="py-3.5 align-middle">
                      <div className="flex justify-end gap-5">
                        {actionsFor(booking, now, role).map((action) => (
                          <button
                            key={action}
                            type="button"
                            disabled={busy === booking.id}
                            aria-busy={busy === booking.id}
                            aria-label={t.actionLabel(t.actions[action], booking.name, time)}
                            onClick={() => {
                              run(booking, action)
                            }}
                            className={cn(
                              textLinkClass,
                              'relative whitespace-nowrap disabled:cursor-progress disabled:opacity-40',
                              // 44 px touch target around the underlined word.
                              'after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[""]',
                            )}
                          >
                            {t.actions[action]}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-175 text-caption text-fg-muted">{t.footnote}</p>
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </main>

      <aside
        aria-labelledby="phone-panel-title"
        className="hidden w-100 shrink-0 flex-col gap-3.5 border-l border-border-subtle bg-surface p-6 xl:flex"
      >
        <h2 id="phone-panel-title" className="text-fg text-h4">
          {t.phone.title}
        </h2>
        <p className="text-caption text-fg-muted">{t.phone.lead}</p>
        {phoneForm('phone-panel', () => void refresh())}
      </aside>

      <Dialog.Root open={phoneOpen} onOpenChange={setPhoneOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-900/60 xl:hidden" />
          <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-100 flex-col gap-3.5 overflow-y-auto border-l border-border-subtle bg-surface p-6 xl:hidden">
            <div className="flex items-start justify-between gap-4">
              <Dialog.Title className="text-fg text-h4">{t.phone.title}</Dialog.Title>
              <Dialog.Close
                aria-label={t.phone.close}
                className="-mt-2 -mr-2 flex size-11 items-center justify-center rounded-sm text-fg hover:bg-elevated"
              >
                <X aria-hidden="true" className="size-5" />
              </Dialog.Close>
            </div>
            <Dialog.Description className="text-caption text-fg-muted">
              {t.phone.lead}
            </Dialog.Description>
            {phoneForm('phone-dialog', () => {
              void refresh()
              setPhoneOpen(false)
            })}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
