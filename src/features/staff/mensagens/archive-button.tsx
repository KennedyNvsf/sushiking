'use client'

import { useTransition } from 'react'

import { textLinkClass } from '@/components/ui/text-link'
import { notify } from '@/components/ui/toast'
import { staff } from '@/content/staff'
import { cn } from '@/lib/cn'

import { setArchived } from './actions'

/** Arquivar / Repor (#52). Blocks repeat presses; errors stay on screen with a retry. */
const t = staff.mensagens

export function ArchiveButton({
  id,
  name,
  archived,
  sample = false,
}: {
  id: string
  name: string
  archived: boolean
  /** Showcase only: saves nothing. */
  sample?: boolean
}) {
  const [pending, startTransition] = useTransition()
  const label = archived ? t.unarchive : t.archive

  const run = () => {
    if (sample) {
      notify.info(t.sample)
      return
    }
    startTransition(async () => {
      const result = await setArchived({ id, archived: !archived })
      if (result.ok) {
        notify.success(archived ? t.restored : t.archived)
        return
      }
      if (result.reason === 'not_found') {
        notify.info(t.errors.not_found)
        return
      }
      notify.error(t.errors.failed, { label: t.errors.retry, onClick: run })
    })
  }

  return (
    <button
      type="button"
      disabled={pending}
      aria-busy={pending}
      aria-label={t.actionLabel(label, name)}
      onClick={run}
      className={cn(
        textLinkClass,
        'relative whitespace-nowrap disabled:cursor-progress disabled:opacity-40',
        // 44 px touch target around the underlined word.
        'after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[""]',
      )}
    >
      {label}
    </button>
  )
}
