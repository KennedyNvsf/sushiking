'use client'

import { animate, motion, useMotionValue } from 'motion/react'
import Image from 'next/image'
import { useEffect, useRef, useSyncExternalStore } from 'react'

import { EASE_IN_OUT, EASE_OUT } from './motion/ease'

/**
 * The hero's brand moment (motion-spec §3 row 1): once per session, ≤ 1.4 s, skippable. The emblem's
 * gold ring strokes in (900 ms, --ease-in-out), the emblem appears, then it hands off into the
 * header logo. It never blocks: pointer events pass through, so the nav and Reservar work from the
 * first frame, and any scroll, key or tap ends it at once. Reduced motion: never shown.
 */
const SESSION_KEY = 'sk-hero-intro'
const EMBLEM_W = 55.4345
const EMBLEM_H = 63.2965
const SIZE = 132

function shouldPlay() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    if (sessionStorage.getItem(SESSION_KEY)) return false
    sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    // Storage blocked (private mode): play, but it will play again next visit. Harmless.
  }
  return true
}

// Decided once per page load in the browser; the server never plays it.
let intro: boolean | null = null
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
const getSnapshot = () => {
  intro ??= shouldPlay()
  return intro
}
const endIntro = () => {
  intro = false
  for (const listener of listeners) listener()
}

export function HeroIntro() {
  const playing = useSyncExternalStore(subscribe, getSnapshot, () => false)
  const emblem = useRef<HTMLDivElement>(null)
  const ring = useMotionValue(0)
  const art = useMotionValue(0)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const scale = useMotionValue(1)
  const opacity = useMotionValue(1)

  useEffect(() => {
    if (!playing) return
    const controls: { stop: () => void }[] = []
    let done = false
    const finish = () => {
      if (done) return
      done = true
      for (const control of controls) control.stop()
      endIntro()
    }

    controls.push(animate(ring, 1, { duration: 0.9, ease: EASE_IN_OUT }))
    controls.push(animate(art, 1, { duration: 0.3, delay: 0.7, ease: EASE_OUT }))

    // Handoff: fly onto the emblem at the left of the header logo, then fade into it.
    const handoff = window.setTimeout(() => {
      const logo = document.querySelector('header a[href="/"]')
      const box = emblem.current?.getBoundingClientRect()
      if (!logo || !box) {
        finish()
        return
      }
      const target = logo.getBoundingClientRect()
      const width = target.height * (EMBLEM_W / EMBLEM_H)
      controls.push(
        animate(x, target.left + width / 2 - (box.left + box.width / 2), {
          duration: 0.4,
          ease: EASE_IN_OUT,
        }),
      )
      controls.push(
        animate(y, target.top + target.height / 2 - (box.top + box.height / 2), {
          duration: 0.4,
          ease: EASE_IN_OUT,
        }),
      )
      controls.push(animate(scale, width / box.width, { duration: 0.4, ease: EASE_IN_OUT }))
      controls.push(
        animate(opacity, 0, { duration: 0.15, delay: 0.3, ease: 'linear', onComplete: finish }),
      )
    }, 950)

    const skip = () => {
      finish()
    }
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
    for (const event of events) window.addEventListener(event, skip, { passive: true, once: true })
    return () => {
      window.clearTimeout(handoff)
      for (const event of events) window.removeEventListener(event, skip)
      for (const control of controls) control.stop()
    }
  }, [playing, ring, art, x, y, scale, opacity])

  if (!playing) return null
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center"
    >
      <motion.div
        ref={emblem}
        className="relative"
        style={{ width: SIZE, height: SIZE * (EMBLEM_H / EMBLEM_W), x, y, scale, opacity }}
      >
        <svg
          viewBox={`0 0 ${EMBLEM_W} ${EMBLEM_H}`}
          className="absolute inset-0 size-full -rotate-90"
          fill="none"
        >
          <motion.circle
            cx={EMBLEM_W / 2}
            cy={35.6}
            r={25.74}
            strokeWidth={1.6}
            className="stroke-brand-gold"
            style={{ pathLength: ring }}
            transform={`rotate(90 ${EMBLEM_W / 2} 35.6)`}
          />
        </svg>
        <motion.div className="absolute inset-0" style={{ opacity: art }}>
          <Image src="/brand/lockup-emblem.svg" alt="" fill sizes={`${SIZE}px`} loading="eager" />
        </motion.div>
      </motion.div>
    </div>
  )
}
