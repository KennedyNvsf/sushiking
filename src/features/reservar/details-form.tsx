'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'

import { Button } from '@/components/ui/button'
import { PrivacyLink } from '@/components/site/privacy-link'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { notify } from '@/components/ui/toast'
import { reservar } from '@/content/reservar'
import { lisbonTime } from '@/lib/time/lisbon'

import { type BookingResult, createReservation } from './actions'
import { bookingSchema, NOTES_MAX } from './schema'
import type { Slot } from './slots'

/**
 * Step 2 · Dados (Figma 97:380 desktop, 27:230 mobile sheet): name, phone, optional email and
 * notes, consent. Validated with the booking schema (minus time and party, which come from step 1)
 * in the browser and again by the Server Action. The submit button blocks repeat presses. If the
 * slot filled while the guest was typing, the 2 nearest free slots appear above the button.
 */
const t = reservar.dados

const detailsSchema = bookingSchema.omit({ arrivalAt: true, partySize: true })
type DetailsInput = z.input<typeof detailsSchema>
type Success = Extract<BookingResult, { ok: true }>

const empty: DetailsInput = {
  name: '',
  phone: '',
  email: '',
  notes: '',
  consent: false,
  website: '',
}

export function DetailsForm({
  arrivalAt,
  partySize,
  full,
  onFull,
  onPickAlternative,
  onSlotGone,
  onBooked,
}: {
  arrivalAt: string
  partySize: number
  /** Set after a "slot full" result: the nearest alternatives (possibly none). */
  full: Slot[] | null
  onFull: (alternatives: Slot[]) => void
  onPickAlternative: (arrivalAt: string) => void
  onSlotGone: () => void
  onBooked: (booking: Success & { name: string }) => void
}) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DetailsInput>({
    resolver: zodResolver(detailsSchema),
    defaultValues: empty,
    mode: 'onTouched',
  })

  const message = (field: keyof typeof reservar.errors, error?: { message?: string }) =>
    error ? (error.message ?? reservar.errors[field]) : undefined

  const onSubmit = handleSubmit(async (values) => {
    const result = await createReservation({ ...values, arrivalAt, partySize })
    if (result.ok) {
      onBooked({ ...result, name: values.name.trim() })
      return
    }
    if (result.reason === 'full') {
      onFull(result.alternatives)
      return
    }
    if (result.reason === 'invalid') {
      if (result.fields.includes('arrivalAt') || result.fields.includes('partySize')) {
        onSlotGone()
        return
      }
      for (const field of result.fields) {
        if (field in empty) setError(field as keyof DetailsInput, { type: 'server' })
      }
      return
    }
    notify.error(
      result.reason === 'rate_limited' ? reservar.errors.rateLimited : reservar.errors.failed,
      { label: 'Tentar', onClick: () => void onSubmit() },
    )
  })

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void onSubmit(event)
      }}
      className="flex flex-col gap-6"
    >
      <div className="grid gap-6 md:grid-cols-2 md:gap-4">
        <Input
          id="reserva-name"
          label={t.name.label}
          placeholder={t.name.placeholder}
          autoComplete="name"
          error={message('name', errors.name)}
          {...register('name')}
        />
        <Input
          id="reserva-phone"
          label={t.phone.label}
          placeholder={t.phone.placeholder}
          helper={t.phone.helper}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          error={message('phone', errors.phone)}
          {...register('phone')}
        />
      </div>
      <Input
        id="reserva-email"
        label={t.email.label}
        placeholder={t.email.placeholder}
        type="email"
        autoComplete="email"
        error={message('email', errors.email)}
        {...register('email')}
      />
      <Textarea
        id="reserva-notes"
        label={t.notes.label}
        placeholder={t.notes.placeholder}
        helper={t.notes.helper}
        maxLength={NOTES_MAX}
        error={message('notes', errors.notes)}
        {...register('notes')}
      />

      {/* Honeypot: off-screen and out of the tab order; people never fill it. */}
      <div aria-hidden="true" className="absolute -left-full size-px overflow-hidden">
        <label htmlFor="reserva-website">Deixe este campo vazio</label>
        <input id="reserva-website" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="flex flex-col gap-2">
        <label className="flex cursor-pointer items-start gap-3 text-fg text-body-s">
          <input
            type="checkbox"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? 'reserva-consent-error' : undefined}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-fg"
            {...register('consent')}
          />
          {t.consent}
        </label>
        <PrivacyLink className="ml-8" />
        {errors.consent && (
          <p
            id="reserva-consent-error"
            className="flex items-center gap-1.5 text-caption text-status-full"
          >
            <X aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2} />
            {message('consent', errors.consent)}
          </p>
        )}
      </div>

      {full && (
        <div role="alert" className="flex flex-col gap-3 border-t border-border-subtle pt-5">
          <p className="flex items-center gap-1.5 text-status-full text-body-s">
            <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
            {full.length > 0 ? reservar.errors.full : reservar.errors.fullNoAlternative}
          </p>
          {full.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-fg-muted text-body-s">{reservar.hora.tryInstead}</span>
              {full.map((slot) => (
                <button
                  key={slot.arrivalAt}
                  type="button"
                  onClick={() => {
                    onPickAlternative(slot.arrivalAt)
                  }}
                  className="min-h-11 rounded-sm border border-fg px-4 text-label text-fg tabular-nums transition-colors duration-(--dur-fast) ease-out hover:bg-elevated"
                >
                  {lisbonTime(slot.arrivalAt)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <Button type="submit" loading={isSubmitting} className="w-full md:w-auto md:self-start">
        {t.submit}
      </Button>
    </form>
  )
}
