'use client'

import { useEffect } from 'react'

/**
 * Turns on the Home in-view reveals (reveal.css). Elements marked data-reveal get data-revealed
 * once, when they enter the viewport. Anything already on screen when this mounts is marked first,
 * so nothing visible is hidden and replayed. Until this runs (or if it never does) all content is
 * shown: the hidden state depends on html[data-reveal-ready], which is set here. A section marked
 * data-reveal-hold is revealed by its owner instead (Reservar, when the O salão sequence runs).
 */
export function RevealObserver() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])'),
    )

    for (const target of targets) {
      const rect = target.getBoundingClientRect()
      if (rect.top < window.innerHeight && rect.bottom > 0 && !('revealHold' in target.dataset))
        target.dataset.revealed = ''
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue
          if ('revealHold' in entry.target.dataset) continue
          entry.target.dataset.revealed = ''
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -15% 0px' },
    )
    for (const target of targets) if (!('revealed' in target.dataset)) observer.observe(target)
    root.dataset.revealReady = ''

    return () => {
      observer.disconnect()
      delete root.dataset.revealReady
    }
  }, [])

  return null
}
