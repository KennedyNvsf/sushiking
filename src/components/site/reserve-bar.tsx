'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { shell } from '@/content/shell'
import { cn } from '@/lib/cn'

import { useScrollChrome } from './use-scroll-chrome'

/**
 * Reserve bar / Mobile 23:73: phones only, slides up once the hero has gone (drawer curve,
 * 400 ms) and stays. Not shown on /reservar itself. While hidden it is inert, so it can't take
 * focus. The in-flow spacer keeps the footer's last links from sitting under the bar.
 * Live availability ("Mesas livres às 20:00") replaces the static line in #9.
 */
export function ReserveBar() {
  const pathname = usePathname()
  const { pastHero } = useScrollChrome()

  if (
    pathname === shell.reserveBar.cta.href ||
    pathname.startsWith(`${shell.reserveBar.cta.href}/`)
  ) {
    return null
  }

  return (
    <>
      <div aria-hidden="true" className="h-19 bg-inverse md:hidden" />
      <aside
        aria-label={shell.reserveBar.line}
        inert={!pastHero}
        className={cn(
          'fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-border-subtle bg-surface px-5 py-3 md:hidden',
          'transition-transform duration-(--dur-sheet) ease-drawer motion-reduce:transition-none',
          !pastHero && 'translate-y-full',
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-caption text-fg-muted">{shell.reserveBar.eyebrow}</p>
          <p className="truncate text-label text-fg">{shell.reserveBar.line}</p>
        </div>
        <Button asChild className="shrink-0">
          <Link href={shell.reserveBar.cta.href}>{shell.reserveBar.cta.label}</Link>
        </Button>
      </aside>
    </>
  )
}
