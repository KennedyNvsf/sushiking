'use client'

import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

/** Every Motion animation respects prefers-reduced-motion (motion-spec §2, §8). */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
