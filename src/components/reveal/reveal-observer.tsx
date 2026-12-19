'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Turns on the site's in-view reveals (reveal.css). Mounted once in the site layout and re-run on
 * every route change, so a page reached by client navigation reveals too. Elements marked
 * data-reveal get data-revealed once, when they enter the viewport. Anything already on screen
 * when this runs is marked first, so nothing visible is hidden and replayed. Until this runs (or
 * if it never does) all content is shown: the hidden state depends on html[data-reveal-ready].
 */
export function RevealObserver() {
  const pathname = usePathname()
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])'),
    )

    for (const target of targets) {
      const rect = target.getBoundingClientRect()
      if (rect.top < window.innerHeight && rect.bottom > 0) target.dataset.revealed = ''
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue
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
  }, [pathname])

  return null
}
