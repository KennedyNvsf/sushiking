import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'

import { ConfirmationDetails, ConfirmationIntro } from '@/features/reservar/confirmation'
import { ReservarFlow } from '@/features/reservar/reservar-flow'
import type { Slot } from '@/features/reservar/slots'

/**
 * Reservar showcase (ticket #10): the flow with sample slots and Realtime off, plus Confirmado
 * with a sample booking, so every state can be checked at any hour (the real page has no slots
 * after the last arrival). Submitting books nothing: the sample times aren't real slots.
 * Previews and local only; production returns 404.
 */
export const metadata: Metadata = {
  title: 'Reservar · showcase · Sushi King',
  robots: { index: false, follow: false },
}

export default function ReservarShowcase() {
  if (process.env.VERCEL_ENV === 'production') notFound()
  return (
    <div className="flex flex-col">
      <section className="px-6 pt-10 pb-22 md:px-12 lg:px-20 lg:pt-24 lg:pb-36">
        <Suspense>
          <SampleFlow />
        </Suspense>
      </section>
      <section className="border-t border-border-subtle px-6 py-22 md:px-12 lg:px-20">
        <Suspense>
          <SampleConfirmation />
        </Suspense>
      </section>
    </div>
  )
}

const STATUSES: Slot['status'][] = [
  'livre',
  'livre',
  'quase_cheio',
  'esgotado',
  'quase_cheio',
  'livre',
]

/** Six half-hour slots from the next half hour, every party size, mixed statuses. */
function sampleSlots(now: Date): Slot[] {
  const first = new Date(now)
  first.setUTCSeconds(0, 0)
  first.setUTCMinutes(first.getUTCMinutes() < 30 ? 30 : 60)
  return STATUSES.flatMap((status, i) => {
    const arrivalAt = new Date(first.getTime() + i * 30 * 60_000).toISOString()
    return [1, 2, 3, 4].map((partySize) => ({
      arrivalAt,
      partySize,
      service: 'jantar' as const,
      tablesLeft: status === 'esgotado' ? 0 : status === 'quase_cheio' ? 1 : 3,
      status,
    }))
  })
}

async function SampleFlow() {
  await connection()
  const now = new Date()
  return (
    <ReservarFlow
      initialSlots={sampleSlots(now)}
      serverNow={now.toISOString()}
      liveUpdates={false}
    />
  )
}

async function SampleConfirmation() {
  await connection()
  const booking = {
    code: 'K7MQ4P',
    manageToken: 'a'.repeat(64),
    arrivalAt: '2026-12-20T20:00:00.000Z',
    partySize: 4,
    name: 'Ana Silva',
    service: 'jantar' as const,
  }
  return (
    <div className="mx-auto grid w-full max-w-320 gap-12 lg:grid-cols-[440fr_640fr] lg:gap-24">
      <ConfirmationIntro booking={booking} headingLevel="h2" />
      <ConfirmationDetails booking={booking} />
    </div>
  )
}
