import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Suspense } from 'react'

import { reservar } from '@/content/reservar'
import { getTodaySlots } from '@/features/reservar/queries'
import { ReservarFlow } from '@/features/reservar/reservar-flow'

export const metadata: Metadata = {
  title: reservar.meta.title,
  description: reservar.meta.description,
}

/**
 * Reservar · Figma 97:299 / 97:380 / 97:483, mobile 97:608 + sheets 27:230 / 27:261 (ticket #10).
 * Dynamic by design (CLAUDE.md, Rendering): today's slots are read per request and then kept live
 * over Realtime. The section shell is static; the flow streams in behind the skeleton.
 */
export default function ReservarPage() {
  return (
    <section
      aria-labelledby="reservar-title"
      className="px-6 pt-10 pb-22 md:px-12 lg:px-20 lg:pt-24 lg:pb-36"
    >
      <Suspense fallback={<FlowSkeleton />}>
        <Flow />
      </Suspense>
    </section>
  )
}

async function Flow() {
  await connection()
  const slots = await getTodaySlots()
  return <ReservarFlow initialSlots={slots} serverNow={new Date().toISOString()} />
}

function FlowSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto grid w-full max-w-320 gap-8 lg:grid-cols-[440fr_640fr] lg:gap-24"
    >
      <div className="flex flex-col gap-5">
        <div className="size-7 rounded-full border border-border-subtle" />
        <div className="h-4 w-36 rounded-xs bg-surface" />
        <div className="h-24 w-full max-w-96 rounded-xs bg-surface" />
        <div className="h-12 w-full max-w-110 rounded-xs bg-surface" />
      </div>
      <div className="h-120 rounded-md border border-border-subtle bg-surface" />
    </div>
  )
}
