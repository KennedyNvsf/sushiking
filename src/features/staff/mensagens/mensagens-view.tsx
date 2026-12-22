import Link from 'next/link'

import { staff } from '@/content/staff'
import { cn } from '@/lib/cn'

import { MessageList } from './message-list'
import type { ContactMessage, MessageView } from './messages'

/**
 * Mensagens (#52): the head (title, count, 30-day note), the two views as links (URL state,
 * ?vista=arquivadas) styled like the staff tabs, and the list. Server-rendered; only the archive
 * buttons are client code. No motion (CLAUDE.md, staff app).
 */
const t = staff.mensagens

export function MensagensView({
  messages,
  view,
  counts,
  basePath,
  sample = false,
}: {
  messages: ContactMessage[]
  view: MessageView
  counts: Record<MessageView, number>
  basePath: string
  sample?: boolean
}) {
  const views: { key: MessageView; href: string; label: string }[] = [
    { key: 'open', href: basePath, label: t.views.open },
    { key: 'archived', href: `${basePath}?vista=arquivadas`, label: t.views.archived },
  ]

  return (
    <main className="flex-1 px-6 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-serif text-mobile-h2 text-fg">{t.title}</h1>
          <p className="text-caption text-fg-muted">{t.lead(counts.open)}</p>
        </div>
        <nav aria-label={t.views.label}>
          <ul className="flex gap-1 rounded-sm border border-border-subtle bg-surface p-1">
            {views.map((item) => {
              const active = item.key === view
              return (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-11 items-center rounded-xs px-4 text-label',
                      active ? 'bg-inverse text-fg-inverse' : 'text-fg-muted hover:text-fg',
                    )}
                  >
                    {t.count(item.label, counts[item.key])}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
      <div className="mt-6">
        <MessageList messages={messages} view={view} sample={sample} />
      </div>
    </main>
  )
}
