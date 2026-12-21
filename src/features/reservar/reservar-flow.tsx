'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

import { DividerList, DividerRow } from '@/components/ui/divider-row'
import { MaskIcon } from '@/components/ui/mask-icon'
import { reservar } from '@/content/reservar'
import { useMedia } from '@/features/home/motion/use-media'
import { lisbonDayLabel, lisbonTime } from '@/lib/time/lisbon'

import { BookingSheet } from './booking-sheet'
import {
  type Booked,
  ConfirmationDetails,
  ConfirmationIntro,
  ConfirmationSheet,
} from './confirmation'
import { DetailsForm } from './details-form'
import { type HoraState, HoraPicker } from './hora-picker'
import { nearestFree, type Service, type Slot, slotsFor } from './slots'
import { useLiveSlots } from './use-live-slots'
import { useNow } from './use-now'

/**
 * The /reservar flow (ticket #10): 1 Hora → 2 Dados → Confirmado.
 * Desktop (≥ 1024): copy on the left, a panel on the right whose content slides in the direction
 * of travel (x ±24 px + fade, 240 ms; motion-spec §5); the left column follows the step.
 * Phones and tablets: step 1 is the page; Dados and Confirmado open in a bottom sheet.
 * Slots are live (Realtime); if the chosen one fills, the picker offers the 2 nearest.
 */
const t = reservar
type Step = 'hora' | 'dados' | 'confirmado'
const EASE_OUT = [0.23, 1, 0.32, 1] as const

function openServices(slots: Slot[], now: Date): Record<Service, boolean> {
  const future = slots.filter((slot) => new Date(slot.arrivalAt) > now)
  return {
    almoco: future.some((slot) => slot.service === 'almoco'),
    jantar: future.some((slot) => slot.service === 'jantar'),
  }
}

export function ReservarFlow({
  initialSlots,
  serverNow,
  liveUpdates = true,
}: {
  initialSlots: Slot[]
  serverNow: string
  /** False only in the /dev/reservar showcase (sample slots). */
  liveUpdates?: boolean
}) {
  const now = useNow(serverNow)
  const { slots, live } = useLiveSlots(initialSlots, liveUpdates)
  const desktop = useMedia('(min-width: 1024px)')
  const reduced = useReducedMotion() ?? false

  const open = openServices(slots, now)
  const [hora, setHora] = useState<HoraState>(() => ({
    service: open.almoco ? 'almoco' : 'jantar',
    party: 2,
    arrivalAt: null,
  }))
  const [step, setStep] = useState<Step>('hora')
  const [direction, setDirection] = useState(1)
  const [full, setFull] = useState<Slot[] | null>(null)
  const [booked, setBooked] = useState<Booked | null>(null)

  // Lunch ends while the page is open: move to dinner (once, when it happens).
  const service: Service = open[hora.service]
    ? hora.service
    : hora.service === 'almoco'
      ? 'jantar'
      : 'almoco'

  const partySlots = slotsFor(slots, hora.party, now).filter((slot) => slot.service === service)
  const chosen = partySlots.find((slot) => slot.arrivalAt === hora.arrivalAt) ?? null
  const arrivalAt = chosen ? chosen.arrivalAt : null
  const filled = chosen?.status === 'esgotado'
  const alternatives =
    filled && arrivalAt ? nearestFree(slots, { arrivalAt, partySize: hora.party }, now) : []

  // What the right column shows: on phones it always stays on step 1 (the sheet takes the rest).
  const panelStep: Step = desktop ? step : 'hora'

  const go = (next: Step) => {
    setDirection(next === 'hora' ? -1 : 1)
    setStep(next)
  }

  // Move focus to the new step's heading so keyboard and screen-reader users follow the flow.
  useEffect(() => {
    if (step === 'hora') return
    requestAnimationFrame(() => {
      document.getElementById('reservar-title')?.focus()
    })
  }, [step])

  const slide = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, x: 24 * direction },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -24 * direction },
      }

  const picker = (
    <HoraPicker
      dayLabel={lisbonDayLabel(now)}
      state={{ ...hora, service, arrivalAt }}
      onChange={(next) => {
        setFull(null)
        setHora(next)
      }}
      serviceOpen={open}
      slots={partySlots}
      filled={filled}
      alternatives={alternatives}
      live={live}
      onContinue={() => {
        go('dados')
      }}
    />
  )

  const form =
    arrivalAt !== null ? (
      <DetailsForm
        arrivalAt={arrivalAt}
        partySize={hora.party}
        full={full}
        onFull={setFull}
        onPickAlternative={(next) => {
          setFull(null)
          setHora({ ...hora, service, arrivalAt: next })
        }}
        onSlotGone={() => {
          setHora({ ...hora, arrivalAt: null })
          go('hora')
        }}
        onBooked={(result) => {
          setBooked({
            code: result.code,
            manageToken: result.manageToken,
            arrivalAt: result.arrivalAt,
            partySize: result.partySize,
            name: result.name,
            service,
          })
          go('confirmado')
        }}
      />
    ) : null

  const summary =
    arrivalAt !== null
      ? `Hoje · ${t.hora.services[service]} · ${lisbonTime(arrivalAt)} · ${t.hora.party(hora.party)}`
      : ''

  return (
    <div className="mx-auto w-full max-w-320 lg:grid lg:grid-cols-[440fr_640fr] lg:items-start lg:gap-24">
      {/* Left column: follows the step on desktop; on phones only step 1's copy. */}
      <div className="flex flex-col">
        <AnimatePresence mode="wait" initial={false}>
          {step === 'confirmado' && booked && desktop ? (
            <motion.div
              key="intro-confirmado"
              {...slide}
              transition={{ duration: 0.24, ease: EASE_OUT }}
            >
              <ConfirmationIntro booking={booked} />
            </motion.div>
          ) : (
            <motion.div
              key={step === 'dados' && desktop ? 'intro-dados' : 'intro-hora'}
              {...slide}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="flex flex-col"
            >
              <MaskIcon src="/ui/ring.svg" className="size-6 text-brand-gold lg:size-7" />
              <p className="mt-5 text-overline text-brand-gold-text">
                {step === 'dados' && desktop ? t.dados.step : t.hora.step}
              </p>
              <h1
                id={step === 'dados' && desktop ? 'reservar-title' : undefined}
                tabIndex={-1}
                className="mt-5 font-serif text-mobile-h1 text-fg focus-visible:outline-none lg:text-display-l"
              >
                {step === 'dados' && desktop ? t.dados.title : t.hora.title}
              </h1>
              <p className="mt-5 text-fg-muted text-body-m lg:text-body-l">
                {step === 'dados' && desktop ? (
                  t.dados.lead
                ) : (
                  <>
                    <span className="lg:hidden">{t.hora.leadMobile}</span>
                    <span className="hidden lg:inline">{t.hora.lead}</span>
                  </>
                )}
              </p>
              <PolicyRows className="mt-10 hidden lg:block" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right column. Step 1 is the same responsive markup everywhere (the panel is CSS from
          1024 px), so the server HTML never jumps; Dados and Confirmado use the panel on desktop
          and a bottom sheet on phones and tablets. */}
      <div className="mt-8 lg:mt-0">
        <div
          className={
            panelStep === 'confirmado'
              ? undefined
              : 'lg:rounded-md lg:border lg:border-border-subtle lg:bg-surface lg:p-12'
          }
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={panelStep} {...slide} transition={{ duration: 0.24, ease: EASE_OUT }}>
              {panelStep === 'hora' && picker}
              {panelStep === 'dados' && (
                <div className="flex flex-col gap-7">
                  <div className="flex items-center justify-between border-b border-border-subtle pb-6">
                    <p className="text-fg tabular-nums text-h4">{summary}</p>
                    <button
                      type="button"
                      onClick={() => {
                        go('hora')
                      }}
                      className="border-b border-fg pb-1 text-label text-fg transition-opacity duration-(--dur-fast) ease-out hover:opacity-70"
                    >
                      {t.dados.change}
                    </button>
                  </div>
                  {form}
                </div>
              )}
              {panelStep === 'confirmado' && booked && <ConfirmationDetails booking={booked} />}
            </motion.div>
          </AnimatePresence>
        </div>
        <PolicyRows className="mt-10" mobile />

        {!desktop && (
          <>
            <BookingSheet
              open={step === 'dados'}
              onClose={() => {
                go('hora')
              }}
              title={t.dados.titleMobile}
              header={
                <button
                  type="button"
                  onClick={() => {
                    go('hora')
                  }}
                  className="border-b border-fg pb-0.5 text-label text-fg"
                >
                  {t.dados.back}
                </button>
              }
            >
              <h2
                id="reservar-title"
                tabIndex={-1}
                className="font-serif text-mobile-h2 text-fg focus-visible:outline-none"
              >
                {t.dados.titleMobile}
              </h2>
              <p className="mt-4 rounded-sm bg-canvas px-4 py-3 text-label text-fg tabular-nums">
                {summary}
              </p>
              <div className="mt-6">{form}</div>
            </BookingSheet>
            <BookingSheet
              open={step === 'confirmado' && booked !== null}
              onClose={() => {
                setBooked(null)
                setHora({ ...hora, arrivalAt: null })
                go('hora')
              }}
              title={t.confirmado.title}
            >
              {booked && <ConfirmationSheet booking={booked} />}
            </BookingSheet>
          </>
        )}
      </div>
    </div>
  )
}

function PolicyRows({ className, mobile = false }: { className?: string; mobile?: boolean }) {
  // Phones show the last two rows under the picker (Figma 97:608); desktop shows all four.
  const rows = mobile ? t.hora.rows.slice(2) : t.hora.rows
  return (
    <DividerList className={mobile ? `${className ?? ''} lg:hidden` : className}>
      {rows.map((row) => (
        <DividerRow key={row.label} label={row.label}>
          {row.value}
        </DividerRow>
      ))}
    </DividerList>
  )
}
