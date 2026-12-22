import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'

import type { ContactMessage } from '@/features/staff/mensagens/messages'
import { viewFrom } from '@/features/staff/mensagens/messages'
import { MensagensView } from '@/features/staff/mensagens/mensagens-view'

/**
 * Staff Mensagens showcase (#52): sample messages (fictional names and numbers), no sign-in,
 * archiving saves nothing. Previews and local only; production returns 404.
 */
export const metadata: Metadata = {
  title: 'Mensagens · showcase · Sushi King',
  robots: { index: false, follow: false },
}

export default function StaffMensagensShowcase({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  if (process.env.VERCEL_ENV === 'production') notFound()
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-fg">
      <Suspense>
        <Sample searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

const DAY = 24 * 60 * 60 * 1000

async function Sample({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await connection()
  const view = viewFrom((await searchParams).vista)
  const now = new Date().getTime()
  const ago = (days: number) => new Date(now - days * DAY).toISOString()
  const inDays = (days: number) => new Date(now + days * DAY).toISOString().slice(0, 10)
  const all: ContactMessage[] = [
    {
      id: '00000000-0000-4000-8000-000000000001',
      subject: 'evento',
      name: 'Ana Silva',
      phone: '+351912345678',
      eventDate: inDays(9),
      partySize: 14,
      email: 'ana@exemplo.pt',
      message:
        'Olá! Queríamos reservar para o jantar de Natal da empresa, 14 pessoas.\nHá menu de grupo?',
      createdAt: ago(0.2),
      archived: false,
    },
    {
      id: '00000000-0000-4000-8000-000000000002',
      subject: 'grupo',
      name: 'Rui Costa',
      phone: '+351933222111',
      eventDate: inDays(3),
      partySize: 7,
      email: null,
      message: 'Mesa para 7 no sábado ao almoço, com duas crianças.',
      createdAt: ago(2),
      archived: false,
    },
    {
      id: '00000000-0000-4000-8000-000000000003',
      subject: 'outro',
      name: 'Marta Lopes',
      phone: '+34612345678',
      eventDate: null,
      partySize: null,
      email: 'marta.lopes@exemplo.es',
      message: 'Têm opções sem glúten no rodízio?',
      createdAt: ago(12),
      archived: true,
    },
  ]
  const messages = all.filter((m) => m.archived === (view === 'archived'))
  const counts = {
    open: all.filter((m) => !m.archived).length,
    archived: all.filter((m) => m.archived).length,
  }
  return (
    <MensagensView
      messages={messages}
      view={view}
      counts={counts}
      basePath="/dev/staff-mensagens"
      sample
    />
  )
}
