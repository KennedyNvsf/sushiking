'use client'

import { motion, useMotionValue } from 'motion/react'
import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { cardapio } from '@/content/cardapio'
import { cn } from '@/lib/cn'

/**
 * The dish video (Figma 113:823): provisional, the same file for every dish. Muted, looping, inline.
 * It loads only when the dish view opens (the poster shows first) and pauses while the tab is
 * hidden. The pause button is always visible (WCAG 2.2.2) and a thin gold line tracks the loop.
 * Reduced motion: no autoplay; the poster shows with a play button.
 */
const t = cardapio.dish
const SRC = '/images/cardapio/prato-video.mp4'
const POSTER = '/images/cardapio/prato-video-poster.jpg'

export function DishVideo({ reduced, className }: { reduced: boolean; className?: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(!reduced)
  const progress = useMotionValue(0)

  useEffect(() => {
    const element = video.current
    if (!element) return
    if (playing)
      void element.play().catch(() => {
        setPlaying(false)
      })
    else element.pause()
  }, [playing])

  // Pause with the tab hidden; resume on return only if it was playing.
  useEffect(() => {
    const onVisibility = () => {
      const element = video.current
      if (!element) return
      if (document.hidden) element.pause()
      else if (playing) void element.play().catch(() => undefined)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [playing])

  // The gold line follows the loop every frame (timeupdate fires only ~4 times a second).
  useEffect(() => {
    if (!playing) return
    let frame = 0
    const tick = () => {
      const element = video.current
      if (element && element.duration > 0) progress.set(element.currentTime / element.duration)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [playing, progress])

  return (
    <figure className={cn('relative overflow-hidden bg-ink-900', className)}>
      <video
        ref={video}
        aria-label={t.videoAlt}
        className="absolute inset-0 size-full object-cover"
        poster={POSTER}
        src={SRC}
        muted
        loop
        playsInline
        preload={reduced ? 'none' : 'auto'}
      />
      <figcaption className="absolute right-4 bottom-5 text-overline text-paper-0">
        {t.videoLabel}
      </figcaption>
      <button
        type="button"
        onClick={() => {
          setPlaying((value) => !value)
        }}
        aria-label={playing ? t.pause : t.play}
        className="absolute bottom-3 left-3 flex size-11 items-center justify-center rounded-full bg-black/45 text-paper-0 transition-colors duration-(--dur-fast) ease-out hover:bg-black/65"
      >
        {playing ? (
          <Pause aria-hidden="true" className="size-4" />
        ) : (
          <Play aria-hidden="true" className="size-4" />
        )}
      </button>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-white/25">
        <motion.span
          className="absolute inset-0 origin-left bg-brand-gold"
          style={{ scaleX: progress }}
        />
      </span>
    </figure>
  )
}
