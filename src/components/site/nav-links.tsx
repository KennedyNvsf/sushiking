'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { shell } from '@/content/shell'
import { cn } from '@/lib/cn'

/** Current page: 1 px underline in the text colour (Nav / Desktop 89:190). */
export function isCurrentPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

type NavLinksProps = {
  className?: string
  linkClassName?: string
  onNavigate?: () => void
}

export function NavLinks({ className, linkClassName, onNavigate }: NavLinksProps) {
  const pathname = usePathname()
  return (
    <ul className={className}>
      {shell.nav.links.map((link) => {
        const current = isCurrentPath(pathname, link.href)
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={current ? 'page' : undefined}
              onClick={onNavigate}
              className={cn(
                'transition-opacity duration-(--dur-fast) ease-out hover:opacity-70',
                current && 'border-b border-fg pb-1',
                linkClassName,
              )}
            >
              {link.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
