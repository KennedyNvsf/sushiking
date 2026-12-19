'use client'

import { type MotionValue, useScroll } from 'motion/react'
import { type ReactNode, useRef } from 'react'

import { cn } from '@/lib/cn'

/**
 * A pinned, scroll-scrubbed stage. When `enabled`, the track is `viewports` screens tall and its
 * child sticks to the viewport while the guest scrolls through it; `children` receives the scroll
 * progress (0 → 1). When disabled (server render, reduced motion, or a breakpoint the section does
 * not pin at) it renders the stage in normal flow and progress never moves.
 */
export function Pinned({
  id,
  enabled,
  viewports,
  className,
  stageClassName,
  children,
}: {
  /** Lets a section find its own track, e.g. to jump to a point in the scrub. */
  id?: string
  enabled: boolean
  viewports: number
  className?: string
  stageClassName?: string
  children: (progress: MotionValue<number>) => ReactNode
}) {
  const track = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })

  return (
    <div
      ref={track}
      id={id}
      className={cn('relative', className)}
      style={enabled ? { height: `${viewports * 100}svh` } : undefined}
    >
      <div
        className={cn(
          enabled && 'sticky top-0 flex h-svh items-center overflow-hidden',
          stageClassName,
        )}
      >
        {children(scrollYProgress)}
      </div>
    </div>
  )
}
