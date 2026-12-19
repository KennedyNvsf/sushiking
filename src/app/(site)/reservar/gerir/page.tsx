import type { Metadata } from 'next'
import { Suspense } from 'react'

import { reservar } from '@/content/reservar'
import { ManageBooking } from '@/features/reservar/manage-booking'

export const metadata: Metadata = {
  title: reservar.manage.meta.title,
  // A capability link: never indexed, never shared on.
  robots: { index: false, follow: false },
}

/**
 * The guest's manage link (ticket #9), /reservar/gerir?t=<token>, shown on Confirmado (#10):
 * the booking and "Cancelar reserva". The token is a query parameter so the path stays static
 * (the shell reads usePathname()); it is read at request time and streams behind the fallback.
 */
export default function ManageBookingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return (
    <section
      aria-labelledby="gerir-title"
      className="px-6 pt-10 pb-22 md:px-12 lg:px-20 lg:pt-24 lg:pb-36"
    >
      <div className="mx-auto max-w-150">
        <Suspense fallback={<ManageSkeleton />}>
          <ManageBooking
            token={searchParams.then((query) => (typeof query.t === 'string' ? query.t : ''))}
          />
        </Suspense>
      </div>
    </section>
  )
}

function ManageSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-6">
      <div className="h-4 w-28 rounded-xs bg-surface" />
      <div className="h-12 w-72 rounded-xs bg-surface" />
      <div className="h-48 w-full rounded-xs bg-surface" />
    </div>
  )
}
