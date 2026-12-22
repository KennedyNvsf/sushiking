import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { staff } from '@/content/staff'
import { viewFrom } from '@/features/staff/mensagens/messages'
import { MensagensView } from '@/features/staff/mensagens/mensagens-view'
import { countMessages, getMessages } from '@/features/staff/mensagens/queries'
import { getStaffSession } from '@/features/staff/session'

/**
 * Mensagens (#52): Gerente only. Other roles get a 404 here, and RLS would show them nothing.
 * The view (por tratar / arquivadas) lives in the URL.
 */
export default function StaffMensagensPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return (
    <Suspense fallback={<div className="flex-1 px-6 py-6 lg:px-8" aria-busy="true" />}>
      <Gerente searchParams={searchParams} />
    </Suspense>
  )
}

async function Gerente({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const session = await getStaffSession()
  if (session.kind !== 'staff' || session.role !== 'gerente') notFound()
  const view = viewFrom((await searchParams).vista)

  const loaded = await Promise.all([getMessages(view), countMessages()]).catch(() => null)
  if (!loaded) {
    return (
      <main className="px-6 py-8 lg:px-8">
        <h1 className="font-serif text-mobile-h2 text-fg">{staff.mensagens.title}</h1>
        <p role="alert" className="mt-2 text-status-full text-body-m">
          {staff.mensagens.errors.load}
        </p>
      </main>
    )
  }
  const [messages, counts] = loaded
  return (
    <MensagensView messages={messages} view={view} counts={counts} basePath="/staff/mensagens" />
  )
}
