'use server'

import * as Sentry from '@sentry/nextjs'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { createClient } from '@/lib/supabase/server'

/**
 * Archive or restore a message (#52). RLS lets only Gerente update, and only archived_at (column
 * grant). An update RLS hides affects no rows rather than failing, so the result checks that a
 * row came back. refresh() re-renders the page with the new lists and counts.
 */
export type ArchiveResult = { ok: true } | { ok: false; reason: 'not_found' | 'failed' }

const input = z.object({ id: z.uuid(), archived: z.boolean() })

export async function setArchived(raw: unknown): Promise<ArchiveResult> {
  const parsed = input.safeParse(raw)
  if (!parsed.success) return { ok: false, reason: 'not_found' }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('contact_messages')
    .update({ archived_at: parsed.data.archived ? new Date().toISOString() : null })
    .eq('id', parsed.data.id)
    .select('id')
  if (error) {
    Sentry.captureMessage('message archive failed', {
      level: 'error',
      tags: { pg_code: error.code },
    })
    return { ok: false, reason: 'failed' }
  }
  if (data.length === 0) return { ok: false, reason: 'not_found' }
  refresh()
  return { ok: true }
}
