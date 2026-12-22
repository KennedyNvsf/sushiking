import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'

import type { Slot } from '@/features/reservar/slots'
import type { StaffBooking } from '@/features/staff/reservas/bookings'
import { ReservasScreen } from '@/features/staff/reservas/reservas-screen'

/**
 * Staff Reservas showcase (#17): the screen with the bookings of Figma 137:343, placed around
 * the current time so every status shows, Realtime off and no sign-in. Actions change a local
 * copy and the phone form saves nothing. Previews and local only; production returns 404.
 */
export const metadata: Metadata = {
  title: 'Reservas · showcase · Sushi King',
  robots: { index: false, follow: false },
}

export default function StaffReservasShowcase() {
  if (process.env.VERCEL_ENV === 'production') notFound()
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-fg">
      <Suspense>
        <Sample />
      </Suspense>
    </div>
  )
}

const MINUTE = 60_000

async function Sample() {
  await connection()
  const now = new Date()
  // Times on the half hour around now, so A chegar, Atrasada and the rest all appear.
  const base = Math.floor(now.getTime() / (30 * MINUTE)) * 30 * MINUTE
  const at = (minutes: number) => new Date(base + minutes * MINUTE).toISOString()
  const row = (id: string, minutes: number, over: Partial<StaffBooking>): StaffBooking => ({
    id,
    code: 'ABC234',
    arrivalAt: at(minutes),
    partySize: 2,
    status: 'confirmed',
    source: 'web',
    name: '',
    notes: null,
    tableLabel: null,
    ...over,
  })
  const bookings: StaffBooking[] = [
    row('1', -30, { name: 'Carla M.', partySize: 4, status: 'seated', tableLabel: '2' }),
    row('2', -30, { name: 'Sofia A.', status: 'no_show' }),
    row('3', -10, { name: 'Tiago V.', status: 'cancelled' }),
    row('4', 0, { name: 'Ana R.', partySize: 4, notes: 'Cadeira de bebé' }),
    row('5', -9, { name: 'Pedro S.', source: 'phone' }),
    row('6', 30, { name: 'Rui C.', partySize: 4 }),
    row('7', 30, { name: 'Marta L.', partySize: 3, source: 'phone', notes: 'Alergia a marisco' }),
    row('8', 60, { name: 'João P.', partySize: 4 }),
    row('9', 90, { name: 'Inês F.' }),
  ]
  const status: Slot['status'][] = ['quase_cheio', 'livre', 'livre', 'livre', 'esgotado']
  const slots: Slot[] = status.map((s, i) => ({
    arrivalAt: at(30 * (i + 1)),
    partySize: 2,
    service: new Date(at(30 * (i + 1))).getUTCHours() < 16 ? 'almoco' : 'jantar',
    tablesLeft: s === 'esgotado' ? 0 : s === 'quase_cheio' ? 2 : 6,
    status: s,
  }))
  return (
    <ReservasScreen
      initial={bookings}
      serverNow={now.toISOString()}
      role="gerente"
      bookableTables={15}
      sampleSlots={slots}
    />
  )
}
