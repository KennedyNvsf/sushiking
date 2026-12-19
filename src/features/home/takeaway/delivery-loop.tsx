'use client'

import { type ReactNode, useEffect, useRef } from 'react'

import './delivery-loop.css'

/**
 * Wraps the takeaway scene and plays its CSS loop only while it is on screen (motion-spec §4c:
 * pauses off screen). Without JavaScript the scene stays in its drawn handover frame.
 */
export function DeliveryLoop({ label, children }: { label: string; children: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = scene.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) element.dataset.playing = ''
      else delete element.dataset.playing
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [])
  return (
    <div
      ref={scene}
      role="img"
      aria-label={label}
      className="delivery-loop relative aspect-[720/560] w-full overflow-hidden md:max-w-150 lg:max-w-none"
    >
      {children}
    </div>
  )
}
