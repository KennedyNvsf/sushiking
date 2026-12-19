'use client'

import { useReducedMotion } from 'motion/react'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

/** Marks a page's dark hero: `<section data-nav-hero data-section="dark">` (ticket #4). */
export const HERO_SELECTOR = '[data-nav-hero]'
/**
 * Routes whose page opens on a dark hero. Until the observer reports, the header assumes this, so the
 * server HTML and the first paint already show the transparent header (no solid → clear flash).
 */
const HERO_ROUTES = new Set(['/'])
/** Below this scroll position the header never hides. */
const HIDE_AFTER_PX = 120

type ScrollChrome = {
  /** A dark hero exists on this page and is still under the header. */
  overHero: boolean
  /** The hero has scrolled out of view, or the page has none. */
  pastHero: boolean
  /** Scrolling down past the top: the header slides away. Never true with reduced motion. */
  hidden: boolean
}

/**
 * Tracks what the fixed shell needs from the page: is the header over a dark hero (transparent,
 * light text) or over content (solid); has the hero gone (the mobile reserve bar appears); which
 * way is the page scrolling (hide on scroll down, show on scroll up).
 *
 * The shell layout persists across client navigation, so hero state is keyed by pathname: a
 * reading from the previous page is ignored until the new page's observer reports.
 */
export function useScrollChrome(): ScrollChrome {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion() ?? false
  const [hero, setHero] = useState<{ pathname: string; inView: boolean } | null>(null)
  const [scrolledDown, setScrolledDown] = useState(false)

  useEffect(() => {
    const element = document.querySelector(HERO_SELECTOR)
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setHero({ pathname, inView: entry.isIntersecting })
      },
      // The hero counts as passed once its bottom edge slides under the header.
      { rootMargin: '-80px 0px 0px 0px' },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [pathname])

  // Signals that the shell is hydrated and listening (e2e waits for it before scrolling: a scroll
  // before hydration is only seen from the next scroll on).
  useEffect(() => {
    document.documentElement.dataset.shellReady = ''
    return () => {
      delete document.documentElement.dataset.shellReady
    }
  }, [])

  useEffect(() => {
    if (reduceMotion) return
    let lastY = window.scrollY
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const y = window.scrollY
        if (y < HIDE_AFTER_PX) setScrolledDown(false)
        else if (y > lastY + 4) setScrolledDown(true)
        else if (y < lastY - 4) setScrolledDown(false)
        lastY = y
      })
    }
    // Keyboard users must always see where focus goes.
    const onFocusIn = () => {
      setScrolledDown(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('focusin', onFocusIn)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('focusin', onFocusIn)
    }
  }, [reduceMotion])

  const heroInView = hero?.pathname === pathname ? hero.inView : HERO_ROUTES.has(pathname)
  return {
    overHero: heroInView,
    pastHero: !heroInView,
    hidden: scrolledDown && !reduceMotion,
  }
}
