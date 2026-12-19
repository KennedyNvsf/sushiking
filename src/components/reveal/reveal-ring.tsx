import { cn } from '@/lib/cn'

/**
 * The gold section ring (Figma 35:430, public/ui/ring.svg) as inline SVG, so the Reservar reveal can
 * draw its stroke (motion-spec §3 row 6). pathLength 1 makes the dash maths size-independent.
 */
export function RevealRing({ id, className }: { id?: string; className?: string }) {
  return (
    <svg
      id={id}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn('reveal-ring -rotate-90', className)}
    >
      <circle
        cx="14"
        cy="14"
        r="13"
        strokeWidth="2"
        stroke="currentColor"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="0"
      />
    </svg>
  )
}
