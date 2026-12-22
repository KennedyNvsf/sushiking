'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { staff } from '@/content/staff'
import { cn } from '@/lib/cn'

/**
 * The staff tabs (Figma 137:349) with the emblem and the current section's name (137:346). Only
 * the sections the role may open are shown; the pages check the role again on the server.
 */
export function StaffTabs({ sections }: { sections: readonly ('reservas' | 'mensagens')[] }) {
  const pathname = usePathname()
  const current =
    sections.find((section) => pathname.startsWith(`/staff/${section}`)) ?? sections[0]

  return (
    <div className="flex flex-1 flex-wrap items-center gap-x-8 gap-y-3">
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size brand mark */}
        <img src="/brand/lockup-emblem.svg" alt="" width={28} height={32} />
        <p className="text-fg text-h4">{current ? staff.nav[current] : ''}</p>
      </div>
      <nav aria-label={staff.nav.label} className="lg:mx-auto">
        <ul className="flex gap-1">
          {sections.map((section) => {
            const active = section === current
            return (
              <li key={section}>
                <Link
                  href={`/staff/${section}`}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-11 items-center rounded-sm px-4 text-label',
                    active ? 'bg-inverse text-fg-inverse' : 'text-fg-muted hover:text-fg',
                  )}
                >
                  {staff.nav[section]}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
