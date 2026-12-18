import type { CSSProperties } from 'react'

import { cn } from '@/lib/cn'

type MaskIconProps = {
  /** A Figma-exported SVG in /public/ui. Its shape is used as a mask, painted in currentColor. */
  src: `/ui/${string}.svg`
  className?: string
}

/**
 * Draws a design asset in the current text colour, so one file serves every variant and the
 * dark-section bands. Decorative: hidden from assistive technology.
 */
export function MaskIcon({ src, className }: MaskIconProps) {
  const style: CSSProperties = { maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` }
  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        'inline-block shrink-0 bg-current mask-contain mask-center mask-no-repeat',
        className,
      )}
    />
  )
}
