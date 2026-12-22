import { z } from 'zod'

import { staff } from '@/content/staff'
import { toE164 } from '@/lib/phone/e164'

import { NOTES_MAX } from '../../reservar/schema'

/**
 * Staff Reservas input (#17): the row actions and the phone-booking form. Shared by the form and
 * the Server Actions; the database checks the same rules again (#51).
 */
const e = staff.reservas.phone.errors

/** The biggest table seats 20 (tables_seats_range); the database allows up to 40 for later. */
export const MAX_PARTY_PHONE = 20

export const statusActionSchema = z.object({
  id: z.uuid(),
  action: z.enum(['arrive', 'no_show', 'undo']),
})

export const phoneBookingSchema = z.object({
  arrivalAt: z.iso.datetime({ offset: true, error: e.arrivalAt }),
  partySize: z.number().int().min(1, e.partySize).max(MAX_PARTY_PHONE, e.partySize),
  name: z.string().trim().min(1, e.name).max(80, e.name),
  phone: z
    .string()
    .trim()
    .refine((value) => toE164(value) !== null, e.phone),
  notes: z.string().trim().max(NOTES_MAX, e.notes),
})

export type PhoneBookingInput = z.input<typeof phoneBookingSchema>
export type PhoneBookingField = keyof PhoneBookingInput
