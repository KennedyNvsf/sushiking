'use client'

import { AlertCircle } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { Button } from '@/components/ui/button'
import { PartyStepper } from '@/components/ui/party-stepper'
import { Segmented } from '@/components/ui/segmented'
import { reservar } from '@/content/reservar'
import { formatHours, restaurant } from '@/content/restaurant'
import { cn } from '@/lib/cn'
import { lisbonTime } from '@/lib/time/lisbon'

import { MAX_PARTY_ONLINE } from './schema'
import { SlotPicker } from './slot-picker'
import type { Service, Slot } from './slots'

/**
 * Step 1 · Hora (Figma 97:337 desktop picker, 97:608 mobile): today's service, party size and the
 * live arrival slots, then Continuar. If the chosen slot fills while the guest looks at it, an
 * inline note offers the 2 nearest free slots (ticket #9 acceptance).
 */
const t = reservar.hora

export type HoraState = {
  service: Service
  party: number
  arrivalAt: string | null
}

export function HoraPicker({
  dayLabel,
  state,
  onChange,
  serviceOpen,
  slots,
  filled,
  alternatives,
  live,
  onContinue,
  className,
}: {
  dayLabel: string
  state: HoraState
  onChange: (next: HoraState) => void
  serviceOpen: Record<Service, boolean>
  slots: Slot[]
  /** The chosen slot is now Esgotado. */
  filled: boolean
  alternatives: Slot[]
  live: boolean
  onContinue: () => void
  className?: string
}) {
  const noneToday = !serviceOpen.almoco && !serviceOpen.jantar
  const canContinue = state.arrivalAt !== null && !filled

  return (
    <div className={cn('flex flex-col gap-7', className)}>
      <p className="text-overline text-fg-muted">1 · {t.today(dayLabel)}</p>

      {noneToday ? (
        <div className="flex flex-col gap-2 border-y border-border-subtle py-6">
          <p className="text-fg text-body-l">{t.noSlots}</p>
          <p className="text-fg-muted text-body-m">{t.noSlotsHint}</p>
        </div>
      ) : (
        <>
          <Segmented
            label={t.serviceLabel}
            value={state.service}
            onValueChange={(service) => {
              onChange({ ...state, service, arrivalAt: null })
            }}
            options={(['almoco', 'jantar'] as const).map((service) => ({
              value: service,
              label: t.services[service],
              description: serviceOpen[service]
                ? formatHours(
                    service === 'almoco' ? restaurant.hours.lunch : restaurant.hours.dinner,
                  )
                : t.ended,
              disabled: !serviceOpen[service],
            }))}
            className="w-full md:max-w-130"
          />

          <p className="text-overline text-fg-muted">2 · {t.partyLabel}</p>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
            <PartyStepper
              value={state.party}
              min={1}
              max={MAX_PARTY_ONLINE}
              onChange={(party) => {
                onChange({ ...state, party })
              }}
              format={t.party}
              label={t.partyLabel}
              decreaseLabel={t.fewer}
              increaseLabel={t.more}
              describedBy="reservar-party-hint"
              className="self-start"
            />
            <p id="reservar-party-hint" className="text-caption text-fg-muted">
              {t.partyHint}
            </p>
          </div>

          <p className="text-overline text-fg-muted">3 · {t.timeLabel}</p>
          <SlotPicker
            slots={slots}
            value={state.arrivalAt}
            onChange={(arrivalAt) => {
              onChange({ ...state, arrivalAt })
            }}
          />

          <AnimatePresence initial={false}>
            {filled && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="flex flex-col gap-3"
              >
                <p className="flex items-center gap-1.5 text-status-full text-body-s">
                  <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
                  {alternatives.length > 0 ? t.filled : reservar.errors.fullNoAlternative}
                </p>
                {alternatives.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-fg-muted text-body-s">{t.tryInstead}</span>
                    {alternatives.map((slot) => (
                      <button
                        key={slot.arrivalAt}
                        type="button"
                        onClick={() => {
                          onChange({ ...state, arrivalAt: slot.arrivalAt })
                        }}
                        className="min-h-11 rounded-sm border border-fg px-4 text-label text-fg tabular-nums transition-colors duration-(--dur-fast) ease-out hover:bg-elevated"
                      >
                        {lisbonTime(slot.arrivalAt)}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {!live && <p className="text-caption text-fg-muted">{t.stale}</p>}

          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p aria-live="polite" className="hidden text-fg tabular-nums text-h4 md:block">
              {state.arrivalAt && !filled
                ? t.summary(lisbonTime(state.arrivalAt), t.party(state.party))
                : t.pick}
            </p>
            <Button
              type="button"
              disabled={!canContinue}
              onClick={onContinue}
              className="w-full md:w-auto"
            >
              {t.continue}
              {state.arrivalAt && !filled && (
                <span className="md:hidden">
                  {' · '}
                  {lisbonTime(state.arrivalAt)} · {t.party(state.party)}
                </span>
              )}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
