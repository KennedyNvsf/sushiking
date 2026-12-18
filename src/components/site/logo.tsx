import Image from 'next/image'
import Link from 'next/link'

import { shell } from '@/content/shell'
import { cn } from '@/lib/cn'

/**
 * Horizontal logo (Nav / Desktop 89:177 at 48 px, Nav / Mobile 89:195 at 40 px: the same vector):
 * gold emblem + crimson wordmark. Brand colours are fixed and hold on ink, so it is an image,
 * never tinted. Concept rebuild: replace with the client's originals before launch.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label={shell.logoLabel} className={cn('inline-flex shrink-0', className)}>
      <Image
        src="/brand/logo.svg"
        alt=""
        width={174.038}
        height={48}
        loading="eager"
        className="h-10 w-auto lg:h-12"
      />
    </Link>
  )
}
