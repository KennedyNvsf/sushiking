'use client'

import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { precos } from '@/content/precos'
import { cn } from '@/lib/cn'

/**
 * The Preços video (Figma 118:742): dishes from the rodízio, a muted loop. The file has no audio
 * track, so it can never play with sound. It plays only while on screen, with motion allowed and
 * without Save-Data; otherwise the poster shows (reduced motion: poster only, never plays). A
 * visible control pauses it (WCAG 2.2.2: moving content over 5 s needs a pause).
 */
const t = precos.video
const SRC = '/images/precos/precos-rodizio.mp4'
// Phones show it about 340 px wide: a 540 × 960 encode is 2.1 MB instead of 3.5 MB (#20).
const SRC_PHONE = '/images/precos/precos-rodizio-540.mp4'
const POSTER = '/images/precos/precos-rodizio-poster.jpg'

function prefersStill() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const connection: unknown = 'connection' in navigator ? navigator.connection : undefined
  const saveData =
    typeof connection === 'object' &&
    connection !== null &&
    'saveData' in connection &&
    connection.saveData === true
  return reduced || saveData
}

const subscribeMotion = (onChange: () => void) => {
  const list = window.matchMedia('(prefers-reduced-motion: reduce)')
  list.addEventListener('change', onChange)
  return () => {
    list.removeEventListener('change', onChange)
  }
}

export function RodizioVideo({ className }: { className?: string }) {
  const video = useRef<HTMLVideoElement>(null)
  // The server renders the poster; the browser decides whether the loop may run.
  const still = useSyncExternalStore(subscribeMotion, prefersStill, () => true)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const element = video.current
    if (!element || still || paused) {
      element?.pause()
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void element.play().catch(() => undefined)
      else element.pause()
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [still, paused])

  return (
    <figure
      className={cn('relative overflow-hidden border border-border-subtle bg-ink-900', className)}
    >
      <video
        ref={video}
        aria-label={t.alt}
        className="absolute inset-0 size-full object-cover"
        poster={POSTER}
        muted
        loop
        playsInline
        preload={still ? 'none' : 'metadata'}
      >
        {!still && (
          <>
            <source src={SRC_PHONE} type="video/mp4" media="(max-width: 767px)" />
            <source src={SRC} type="video/mp4" />
          </>
        )}
      </video>
      <figcaption className="absolute bottom-6 left-5 text-overline text-paper-0">
        {t.label}
      </figcaption>
      {!still && (
        <button
          type="button"
          onClick={() => {
            setPaused((value) => !value)
          }}
          aria-label={t.pause}
          aria-pressed={paused}
          className="absolute right-3 bottom-3 flex size-11 items-center justify-center rounded-sm bg-black/45 text-paper-0 transition-colors duration-(--dur-fast) ease-out hover:bg-black/65"
        >
          {paused ? (
            <Play aria-hidden="true" className="size-5" />
          ) : (
            <Pause aria-hidden="true" className="size-5" />
          )}
        </button>
      )}
    </figure>
  )
}
