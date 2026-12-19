import type { CSSProperties, ReactNode } from 'react'

import { cn } from '@/lib/cn'

/**
 * Divider row · Figma 90:11. Editorial list row: 12 px caps key, Jost value, 1 px top rule.
 * Lists are divider rows, never cards or bullets. Rendered as a description list.
 */
export function DividerList({
  children,
  className,
  style,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  // The last row in a list adds a bottom rule.
  return (
    <dl className={cn('border-b border-border-subtle', className)} style={style}>
      {children}
    </dl>
  )
}

type DividerRowProps = {
  label: ReactNode
  children: ReactNode
  className?: string
}

export function DividerRow({ label, children, className }: DividerRowProps) {
  return (
    <div className={cn('flex items-start gap-6 border-t border-border-subtle py-5', className)}>
      <dt className="w-30 shrink-0 text-overline text-fg-muted">{label}</dt>
      <dd className="min-w-0 flex-1 text-fg text-body-l">{children}</dd>
    </div>
  )
}
