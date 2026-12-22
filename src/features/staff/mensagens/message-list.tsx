import { staff } from '@/content/staff'
import { cn } from '@/lib/cn'
import { formatPhone } from '@/lib/phone/e164'
import { lisbonDayLabel, lisbonTime } from '@/lib/time/lisbon'

import { ArchiveButton } from './archive-button'
import { type ContactMessage, deletesAt, eventDay, type MessageView } from './messages'

/**
 * Gerente's messages (#52) as divider rows, newest first (CLAUDE.md: lists are divider rows,
 * never cards). Not drawn in Figma: built from the staff list's type and the Divider row (90:11)
 * key/value pattern. Phone and email are plain links (they don't leave the site for a page, so
 * no outbound arrow). Each message is an article headed by the sender's name.
 */
const t = staff.mensagens

const linkClass = 'border-b border-fg pb-0.5 text-body-s text-fg hover:opacity-70'

export function MessageList({
  messages,
  view,
  sample = false,
}: {
  messages: ContactMessage[]
  view: MessageView
  sample?: boolean
}) {
  if (messages.length === 0) {
    return (
      <p className="border-y border-border-subtle py-6 text-fg-muted text-body-m">
        {t.empty[view]}
      </p>
    )
  }

  return (
    <ul className="border-t border-border-subtle">
      {messages.map((message) => (
        <li key={message.id} className="border-b border-border-subtle py-5">
          <article
            aria-labelledby={`message-${message.id}`}
            className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:gap-8"
          >
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex rounded-xs border border-border-strong px-2 py-0.75 text-overline text-fg">
                  {t.subjects[message.subject]}
                </span>
                <h2 id={`message-${message.id}`} className="text-label text-fg">
                  {message.name}
                </h2>
                <p className="text-caption text-fg-muted">
                  {t.received(lisbonDayLabel(message.createdAt), lisbonTime(message.createdAt))}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
                <Field label={t.fields.phone}>
                  <a href={`tel:${message.phone}`} className={linkClass}>
                    {formatPhone(message.phone)}
                  </a>
                </Field>
                <Field label={t.fields.email}>
                  {message.email ? (
                    <a href={`mailto:${message.email}`} className={cn(linkClass, 'break-all')}>
                      {message.email}
                    </a>
                  ) : (
                    <span className="text-fg-muted">{t.none}</span>
                  )}
                </Field>
                <Field label={t.fields.date}>
                  {message.eventDate ? lisbonDayLabel(eventDay(message.eventDate)) : t.none}
                </Field>
                <Field label={t.fields.people}>
                  {message.partySize ? t.people(message.partySize) : t.none}
                </Field>
              </dl>

              <p className="max-w-175 whitespace-pre-line text-fg text-body-m">{message.message}</p>
              <p className="text-caption text-fg-muted">
                {t.deletes(lisbonDayLabel(deletesAt(message.createdAt)))}
              </p>
            </div>

            <div className="md:pt-1">
              <ArchiveButton
                id={message.id}
                name={message.name}
                archived={message.archived}
                sample={sample}
              />
            </div>
          </article>
        </li>
      ))}
    </ul>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-overline text-fg-muted">{label}</dt>
      <dd className="text-fg text-body-s">{children}</dd>
    </div>
  )
}
