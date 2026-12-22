import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { staff } from '@/content/staff'
import { getStaffSession } from '@/features/staff/session'

/** Mensagens (#52 fills it): Gerente only. Other roles get a 404 (RLS would show them nothing). */
export default function StaffMensagensPage() {
  return (
    <Suspense>
      <Gerente />
    </Suspense>
  )
}

async function Gerente() {
  const session = await getStaffSession()
  if (session.kind !== 'staff' || session.role !== 'gerente') notFound()
  return (
    <main className="px-6 py-8 lg:px-8">
      <h1 className="text-fg text-h4">{staff.nav.mensagens}</h1>
      <p className="mt-2 text-fg-muted text-body-m">{staff.soon.mensagens}</p>
    </main>
  )
}
