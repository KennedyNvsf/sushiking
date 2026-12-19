'use client'

import { useSyncExternalStore } from 'react'

/**
 * A media query as React state. The server snapshot is false, so the prerendered HTML is always
 * the plain, unpinned version; the browser switches to the motion version after hydration.
 */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => {
        list.removeEventListener('change', onChange)
      }
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Desktop (≥ 1024 px) with motion allowed: where the pinned, scroll-driven sections run. */
export const DESKTOP_MOTION = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'
/** Any width with motion allowed. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
