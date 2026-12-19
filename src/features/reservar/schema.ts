import { z } from 'zod'

import { reservar } from '@/content/reservar'
import { toE164 } from '@/lib/phone/e164'

/**
 * A booking request (ticket #9): one schema for the /reservar form (#10) and the Server Action.
 * The database checks the same rules again (slot of today, party size, consent, capacity).
 */
const e = reservar.errors

export const MAX_PARTY_ONLINE = 4
export const NOTES_MAX = 300

export const bookingSchema = z.object({
  arrivalAt: z.iso.datetime({ offset: true, error: e.slot }),
  partySize: z
    .number({ error: e.party })
    .int(e.party)
    .min(1, e.party)
    .max(MAX_PARTY_ONLINE, e.party),
  name: z.string().trim().min(1, e.name).max(80, e.name),
  phone: z
    .string()
    .trim()
    .refine((value) => toE164(value) !== null, e.phone),
  email: z
    .string()
    .trim()
    .refine((value) => value === '' || z.email().safeParse(value).success, e.email)
    .refine((value) => value.length <= 254, e.email),
  notes: z.string().trim().max(NOTES_MAX, e.notes),
  consent: z.boolean().refine((value) => value, e.consent),
  // Honeypot (see the contact form): anything here is a bot.
  website: z.string().max(200),
})

export type BookingInput = z.input<typeof bookingSchema>

export function toRpcArgs(values: z.output<typeof bookingSchema>, clientKey: string) {
  const phone = toE164(values.phone)
  if (phone === null) throw new Error('phone passed validation but is not E.164')
  return {
    p_arrival: values.arrivalAt,
    p_party: values.partySize,
    p_name: values.name,
    p_phone: phone,
    p_consent: values.consent,
    p_client_key: clientKey,
    ...(values.email ? { p_email: values.email } : {}),
    ...(values.notes ? { p_notes: values.notes } : {}),
  }
}

export const manageTokenSchema = z.string().regex(/^[0-9a-f]{64}$/)
