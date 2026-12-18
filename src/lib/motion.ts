import type { Transition } from 'motion/react'

/** Springs from motion-spec v0.7 §2 (Apple model, no bounce unless released from a drag). */
export const spring = {
  /** Tabs, toggles, indicators. */
  snappy: { type: 'spring', duration: 0.35, bounce: 0 },
  /** Only when a sheet is released from a drag. */
  sheet: { type: 'spring', duration: 0.4, bounce: 0.15 },
} as const satisfies Record<string, Transition>
