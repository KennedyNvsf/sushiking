import type { Database } from '@/lib/supabase/database.types'

/** Contact messages as Gerente reads them (#52). Shared by the query and the showcase. */
type Row = Database['public']['Tables']['contact_messages']['Row']

export type ContactSubject = Row['subject']
export type MessageView = 'open' | 'archived'

export type ContactMessage = {
  id: string
  subject: ContactSubject
  name: string
  phone: string
  /** "YYYY-MM-DD" or null. */
  eventDate: string | null
  partySize: number | null
  email: string | null
  message: string
  /** ISO instant (UTC). */
  createdAt: string
  archived: boolean
}

/** ADR-008: messages are deleted 30 days after they arrive (pg_cron). */
export const RETENTION_DAYS = 30

export function deletesAt(createdAt: string): Date {
  return new Date(new Date(createdAt).getTime() + RETENTION_DAYS * 24 * 60 * 60 * 1000)
}

/** ?vista=arquivadas → archived; anything else → open (URL state, so the view survives reloads). */
export function viewFrom(vista: string | string[] | undefined): MessageView {
  return vista === 'arquivadas' ? 'archived' : 'open'
}

/** A date-only value shown as the booking screens write days, at noon UTC so it never shifts. */
export function eventDay(date: string): Date {
  return new Date(`${date}T12:00:00Z`)
}
