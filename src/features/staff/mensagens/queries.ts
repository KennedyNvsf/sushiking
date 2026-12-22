import 'server-only'

import { createClient } from '@/lib/supabase/server'

import type { ContactMessage, MessageView } from './messages'

/**
 * Gerente's messages (#52), read as the signed-in member: RLS returns rows to Gerente only.
 * Messages live 30 days, so a view holds at most a few hundred; 500 is a safety cap.
 */
export class MensagensError extends Error {
  override name = 'MensagensError'
}

const COLUMNS =
  'id, subject, name, phone, event_date, party_size, email, message, created_at, archived_at' as const

export async function getMessages(view: MessageView): Promise<ContactMessage[]> {
  const supabase = await createClient()
  const query = supabase
    .from('contact_messages')
    .select(COLUMNS)
    .order('created_at', { ascending: false })
    .limit(500)
  const { data, error } = await (view === 'archived'
    ? query.not('archived_at', 'is', null)
    : query.is('archived_at', null))
  if (error) throw new MensagensError(`Could not load messages: ${error.code}`)
  return data.map((row) => ({
    id: row.id,
    subject: row.subject,
    name: row.name,
    phone: row.phone,
    eventDate: row.event_date,
    partySize: row.party_size,
    email: row.email,
    message: row.message,
    createdAt: new Date(row.created_at).toISOString(),
    archived: row.archived_at !== null,
  }))
}

export async function countMessages(): Promise<Record<MessageView, number>> {
  const supabase = await createClient()
  const head = { count: 'exact', head: true } as const
  const [open, archived] = await Promise.all([
    supabase.from('contact_messages').select('id', head).is('archived_at', null),
    supabase.from('contact_messages').select('id', head).not('archived_at', 'is', null),
  ])
  if (open.error ?? archived.error) throw new MensagensError('Could not count messages')
  return { open: open.count ?? 0, archived: archived.count ?? 0 }
}
