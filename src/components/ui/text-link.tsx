import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/cn'

import { MaskIcon } from './mask-icon'

/**
 * Text link · Figma 90:7. Ink text, 1 px underline. The drawn arrow marks links that leave the
 * site (directions, phone, Instagram); links that stay on the site have no arrow.
 */
type TextLinkProps = Omit<ComponentProps<'a'>, 'href' | 'children'> & {
  href: string
  children: ReactNode
  /** Leaves the site: shows the arrow and renders a plain <a>. */
  outbound?: boolean
}

export const textLinkClass =
  'inline-flex items-center gap-2 border-b border-fg pb-1 text-label text-fg transition-opacity duration-(--dur-fast) ease-out hover:opacity-70'

export function TextLink({ href, children, outbound = false, className, ...rest }: TextLinkProps) {
  if (!outbound) {
    return (
      <Link href={href} className={cn(textLinkClass, className)} {...rest}>
        {children}
      </Link>
    )
  }

  const opensNewTab = rest.target === '_blank'
  return (
    <a
      href={href}
      className={cn(textLinkClass, className)}
      rel={opensNewTab ? 'noopener noreferrer' : rest.rel}
      {...rest}
    >
      {children}
      <MaskIcon src="/ui/arrow-outbound.svg" className="size-4" />
      {opensNewTab && <span className="sr-only"> (abre noutro separador)</span>}
    </a>
  )
}
