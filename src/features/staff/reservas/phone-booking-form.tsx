'use client'

import { AlertCircle } from 'lucide-react'
import { useEffect, useState, useTransition } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PartyStepper } from '@/components/ui/party-stepper'
import { Segmented } from '@/components/ui/segmented'
import { Textarea } from '@/components/ui/textarea'
import { notify } from '@/components/ui/toast'
import { formatHours, restaurant } from '@/content/restaurant'
import { staff } from '@/content/staff'
import { createClient } from '@/lib/supabase/client'
import { lisbonDayLabel, lisbonTime } from '@/lib/time/lisbon'

import { SlotPicker } from '../../reservar/slot-picker'
import type { Slot } from '../../reservar/slots'
import { createPhoneBooking } from './actions'
import { currentService, type Service } from './bookings'
import { MAX_PARTY_PHONE, type PhoneBookingField } from './schema'

/**
 * Nova reserva por telefone · Figma 137:655 (#17). Same rules as the website (today, a real slot,
 * a table left, the day lock) but any party size up to the biggest table and no consent box.
 * Slots come from staff_slots(party) and refresh whenever the bookings change (`version`).
 * Today only for this phase, so the date is shown, not chosen.
 */
const t = staff.reservas.phone

type Fields = { name: string; phone: string; notes: string }
const EMPTY: Fields = { name: '', phone: '', notes: '' }

export function PhoneBookingForm({
  now,
  version,
  onSaved,
  idPrefix,
  sampleSlots,
}: {
  now: Date
  /** Changes when today's bookings change, so the slots refetch. */
  version: unknown
  onSaved: () => void
  /** Keeps ids unique when the form is on the page and in the dialog. */
  idPrefix: string
  /** Showcase only: fixed slots, and saving books nothing. */
  sampleSlots?: Slot[]
}) {
  const [service, setService] = useState<Service>(() => currentService(now))
  const [party, setParty] = useState(2)
  const [slots, setSlots] = useState<Slot[]>([])
  const [arrivalAt, setArrivalAt] = useState<string | null>(null)
  const [fields, setFields] = useState<Fields>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<PhoneBookingField | 'full', string>>>({})
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    if (sampleSlots) return
    let cancelled = false
    void createClient()
      .rpc('staff_slots', { p_party: party })
      .then(({ data, error }) => {
        if (cancelled || error) return
        setSlots(
          data.map((row) => ({
            arrivalAt: new Date(row.arrival_at).toISOString(),
            partySize: party,
            service: row.service,
            tablesLeft: row.tables_left,
            status: row.status,
          })),
        )
      })
    return () => {
      cancelled = true
    }
  }, [party, version, sampleSlots])

  const shown = (sampleSlots ?? slots).filter(
    (slot) => slot.service === service && new Date(slot.arrivalAt) > now,
  )
  const chosen = shown.find((slot) => slot.arrivalAt === arrivalAt)
  // A slot that filled (or passed) since it was chosen is no longer a valid choice.
  const selected = chosen && chosen.status !== 'esgotado' ? arrivalAt : null

  const set = (key: keyof Fields) => (value: string) => {
    setFields((current) => ({ ...current, [key]: value }))
  }

  const submit = () => {
    if (sampleSlots) {
      notify.info(t.sample)
      return
    }
    startTransition(async () => {
      const result = await createPhoneBooking({
        arrivalAt: selected ?? '',
        partySize: party,
        ...fields,
      })
      if (result.ok) {
        notify.success(t.saved(result.code, lisbonTime(result.arrivalAt)))
        setFields(EMPTY)
        setArrivalAt(null)
        setErrors({})
        onSaved()
        return
      }
      if (result.reason === 'invalid') {
        setErrors(
          Object.fromEntries(
            result.fields
              .filter((field): field is PhoneBookingField => field in t.errors)
              .map((field) => [field, t.errors[field]]),
          ),
        )
        return
      }
      if (result.reason === 'full') {
        setArrivalAt(null)
        setErrors({ full: t.errors.full })
        return
      }
      notify.error(
        result.reason === 'forbidden'
          ? staff.reservas.errors.forbidden
          : staff.reservas.errors.failed,
        { label: staff.reservas.errors.retry, onClick: submit },
      )
    })
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-3.5"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <div className="flex flex-col gap-2">
        <p className="text-label text-fg">{t.date}</p>
        <p className="text-fg text-body-m">{t.today(lisbonDayLabel(now))}</p>
      </div>

      <Segmented
        still
        label={staff.reservas.serviceLabel}
        value={service}
        onValueChange={(next) => {
          setService(next)
          setArrivalAt(null)
        }}
        options={(['almoco', 'jantar'] as const).map((value) => ({
          value,
          label: staff.reservas.services[value],
          description: formatHours(
            value === 'almoco' ? restaurant.hours.lunch : restaurant.hours.dinner,
          ),
        }))}
        className="w-full"
      />

      <PartyStepper
        value={party}
        min={1}
        max={MAX_PARTY_PHONE}
        onChange={(next) => {
          setParty(next)
          setArrivalAt(null)
        }}
        format={staff.reservas.party}
        label={t.partyLabel}
        decreaseLabel={t.fewer}
        increaseLabel={t.more}
        className="self-start"
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">{t.timeLabel}</legend>
        {shown.length === 0 ? (
          <p className="text-fg-muted text-body-s">{t.noSlots}</p>
        ) : (
          <SlotPicker
            still
            compact
            name={`${idPrefix}-arrival`}
            slots={shown}
            value={selected}
            onChange={(next) => {
              setArrivalAt(next)
              setErrors(({ arrivalAt: _, full: __, ...rest }) => rest)
            }}
          />
        )}
        {(errors.arrivalAt ?? errors.full) && (
          <p role="alert" className="flex items-center gap-1.5 text-status-full text-body-s">
            <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
            {errors.full ?? errors.arrivalAt}
          </p>
        )}
      </fieldset>

      <Input
        id={`${idPrefix}-name`}
        label={t.name}
        placeholder={t.namePlaceholder}
        autoComplete="off"
        value={fields.name}
        onChange={(event) => {
          set('name')(event.target.value)
        }}
        error={errors.name}
      />
      <Input
        id={`${idPrefix}-phone`}
        label={t.phoneLabel}
        placeholder={t.phonePlaceholder}
        type="tel"
        inputMode="tel"
        autoComplete="off"
        value={fields.phone}
        onChange={(event) => {
          set('phone')(event.target.value)
        }}
        error={errors.phone}
      />
      <Textarea
        id={`${idPrefix}-notes`}
        label={t.notes}
        placeholder={t.notesPlaceholder}
        value={fields.notes}
        onChange={(event) => {
          set('notes')(event.target.value)
        }}
        error={errors.notes}
      />

      <Button type="submit" loading={pending} className="w-full">
        {t.submit}
      </Button>
    </form>
  )
}
