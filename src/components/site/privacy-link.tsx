import Link from 'next/link'

import { privacidade } from '@/content/privacidade'
import { cn } from '@/lib/cn'

/**
 * "Como tratamos os seus dados" under a form's consent box (#54). Opens /privacidade in a new tab
 * so a half-filled booking or message is not lost; screen readers hear that it opens a new tab.
 */
export function PrivacyLink({ className }: { className?: string }) {
  return (
    <Link
      href="/privacidade"
      target="_blank"
      className={cn(
        'self-start border-b border-fg-muted pb-0.5 text-caption text-fg-muted hover:border-fg hover:text-fg',
        className,
      )}
    >
      {privacidade.formLink}
      <span className="sr-only"> {privacidade.newTab}</span>
    </Link>
  )
}
