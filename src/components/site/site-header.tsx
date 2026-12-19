'use client'

import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { shell } from '@/content/shell'
import { cn } from '@/lib/cn'

import { Logo } from './logo'
import { MobileMenu } from './mobile-menu'
import { NavLinks } from './nav-links'
import { useDarkBand } from './dark-band'
import { useScrollChrome } from './use-scroll-chrome'

/**
 * Nav / Desktop 89:190 (≥ 1024 px) and Nav / Mobile 89:202. Over a page's dark hero the header is
 * transparent and takes the dark-section colours (Figma: "renders light automatically"); once the
 * hero has gone it turns solid (canvas + hairline, a state Figma doesn't draw: design gap). It
 * slides away on scroll down and returns on scroll up; with reduced motion it never moves. Over a
 * page's dark band (setDarkBand) the solid header takes the dark palette too.
 */
export function SiteHeader() {
  const { overHero, hidden } = useScrollChrome()
  // A dark band under the solid header (Cardápio 07–08) recolours it with the same tokens.
  const darkBand = useDarkBand()

  return (
    <header
      data-site-header
      data-section={overHero || darkBand ? 'dark' : undefined}
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition duration-(--dur-base) ease-out motion-reduce:transition-none',
        overHero
          ? // tokens.css paints [data-section="dark"] with the canvas colour; the header stays see-through.
            'bg-transparent! px-6 pt-5 lg:px-20 lg:pt-8'
          : 'border-b border-border-subtle bg-canvas px-6 py-3 lg:px-20 lg:py-4',
        hidden && '-translate-y-full',
      )}
    >
      <div className="mx-auto flex h-12 max-w-320 items-center justify-between gap-8 lg:h-14">
        <Logo />
        <nav aria-label={shell.nav.label} className="hidden lg:block">
          <NavLinks className="flex items-center gap-10 text-label text-fg" />
        </nav>
        <Button asChild className="hidden lg:inline-flex">
          <Link href={shell.nav.cta.href}>{shell.nav.cta.label}</Link>
        </Button>
        <div className="lg:hidden">
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}
