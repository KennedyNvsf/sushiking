import { connection } from 'next/server'
import { Suspense } from 'react'

import { staff } from '@/content/staff'
import { getBookableTables, getTodayBookings } from '@/features/staff/reservas/queries'
import { ReservasScreen } from '@/features/staff/reservas/reservas-screen'
import { getStaffSession } from '@/features/staff/session'

/**
 * Reservas (#17): today's bookings and phone bookings, for Sala and Gerente. The layout already
 * sent anyone else away; the role here only picks which actions to show (RLS enforces them).
 */
export default function StaffReservasPage() {
  return (
    <Suspense fallback={<div className="flex-1 px-6 py-6 lg:px-8" aria-busy="true" />}>
      <Reservas />
    </Suspense>
  )
}

async function Reservas() {
  await connection()
  const session = await getStaffSession()
  if (session.kind !== 'staff') return null
  const now = new Date()
  const loaded = await Promise.all([getTodayBookings(now), getBookableTables()]).catch(() => null)
  if (!loaded) {
    return (
      <main className="px-6 py-8 lg:px-8">
        <h1 className="font-serif text-mobile-h2 text-fg">{staff.nav.reservas}</h1>
        <p role="alert" className="mt-2 text-status-full text-body-m">
          {staff.reservas.errors.load}
        </p>
      </main>
    )
  }
  const [bookings, tables] = loaded
  return (
    <ReservasScreen
      initial={bookings}
      serverNow={now.toISOString()}
      role={session.role}
      bookableTables={tables}
    />
  )
}
