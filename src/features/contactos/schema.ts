import { z } from 'zod'

import { contactos } from '@/content/contactos'
import { toE164 } from '@/lib/phone/e164'
import { lisbonToday } from '@/lib/time/lisbon'

/**
 * The "Grupos e eventos" form (ticket #11). One schema for the browser (React Hook Form) and the
 * Server Action, so the rules can't drift. The database repeats the hard limits as constraints.
 */
const e = contactos.form.errors

export const CONTACT_SUBJECTS = ['grupo', 'evento', 'outro'] as const
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number]

export const MESSAGE_MAX = 500

export const contactSchema = z.object({
  subject: z.enum(CONTACT_SUBJECTS, { error: e.subject }),
  name: z.string().trim().min(1, e.name).max(80, e.name),
  phone: z
    .string()
    .trim()
    .refine((value) => toE164(value) !== null, e.phone),
  // Optional; when given, from today on (Lisbon). Native date inputs send "" when empty.
  date: z
    .string()
    .trim()
    .refine((value) => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value), e.date)
    .refine((value) => value === '' || value >= lisbonToday(), e.date),
  people: z
    .string()
    .trim()
    .refine((value) => {
      if (value === '') return true
      const people = Number(value)
      return Number.isInteger(people) && people >= 1 && people <= 200
    }, e.people),
  email: z
    .string()
    .trim()
    .refine((value) => value === '' || z.email().safeParse(value).success, e.email)
    .refine((value) => value.length <= 254, e.email),
  message: z.string().trim().min(1, e.message).max(MESSAGE_MAX, e.message),
  consent: z.boolean().refine((value) => value, e.consent),
  // Honeypot: real people never see it, so anything here is a bot (the action drops it quietly).
  website: z.string().max(200),
})

export type ContactInput = z.input<typeof contactSchema>

/** The shape submit_contact_message() takes, from validated form values. */
export function toRpcArgs(values: z.output<typeof contactSchema>, clientKey: string) {
  const phone = toE164(values.phone)
  if (phone === null) throw new Error('phone passed validation but is not E.164')
  return {
    p_subject: values.subject,
    p_name: values.name,
    p_phone: phone,
    p_message: values.message,
    p_consent: values.consent,
    p_client_key: clientKey,
    ...(values.date ? { p_event_date: values.date } : {}),
    ...(values.people ? { p_party_size: Number(values.people) } : {}),
    ...(values.email ? { p_email: values.email } : {}),
  }
}
