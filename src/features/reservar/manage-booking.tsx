import Link from 'next/link'

import { DividerList, DividerRow } from '@/components/ui/divider-row'
import { TextLink } from '@/components/ui/text-link'
import { reservar } from '@/content/reservar'
import { lisbonTime } from '@/lib/time/lisbon'

import { CancelBooking } from './cancel-booking'
import { getBookingByToken } from './queries'
import { manageTokenSchema } from './schema'

/**
 * The booking behind a manage link (ticket #9): code, time, party and status, and the cancel
 * action while it is still possible. Unknown or expired links (the data is removed 2 days after
 * the visit) get an explanation, not an error page. Not drawn in Figma (tech-debt).
 */
const t = reservar.manage

export async function ManageBooking({ token }: { token: Promise<string> }) {
  const parsed = manageTokenSchema.safeParse(await token)
  const booking = parsed.success ? await getBookingByToken(parsed.data) : null

  if (!booking) {
    return (
      <div className="flex flex-col gap-4">
        <h1 id="gerir-title" className="font-serif text-mobile-h1 text-fg lg:text-h1">
          {t.notFound.title}
        </h1>
        <p className="text-fg-muted text-body-l">{t.notFound.body}</p>
        <Link href="/" className="self-start border-b border-fg pb-1 text-label text-fg">
          {t.back}
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <p className="text-overline text-brand-gold-text">{t.overline}</p>
      <h1 id="gerir-title" className="mt-4 font-serif text-mobile-h1 text-fg lg:text-h1">
        {t.title(booking.firstName)}
      </h1>
      <DividerList className="mt-8">
        <DividerRow label={t.rows.code}>
          <span className="tracking-widest tabular-nums">{booking.code}</span>
        </DividerRow>
        <DividerRow label={t.rows.time}>
          <span className="tabular-nums">{lisbonTime(booking.arrivalAt)}</span>
        </DividerRow>
        <DividerRow label={t.rows.party}>
          <span className="tabular-nums">{booking.partySize}</span>
        </DividerRow>
        <DividerRow label={t.rows.status}>{t.status[booking.status]}</DividerRow>
      </DividerList>
      {booking.cancellable ? (
        <CancelBooking token={parsed.success ? parsed.data : ''} />
      ) : (
        booking.status === 'confirmed' && (
          <p className="mt-6 text-fg-muted text-body-m">{t.notCancellable}</p>
        )
      )}
      <TextLink href="/" className="mt-10 self-start">
        {t.back}
      </TextLink>
    </div>
  )
}
