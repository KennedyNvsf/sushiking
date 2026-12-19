'use client'

import { useEffect, useRef, useState } from 'react'

import { home } from '@/content/home'
import { cn } from '@/lib/cn'

import { DishPage, PAGES } from './pages'

/**
 * Phones and tablets (< 1024 px, motion-spec §4): no pin and no 3D. The pages are a horizontal
 * carousel with native scroll-snap (the next page peeks 30 px) and sticky category chips that
 * follow the visible page; tapping a chip scrolls to its page.
 */
export function CardapioCarousel() {
  const scroller = useRef<HTMLDivElement>(null)
  const chips = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const root = scroller.current
    if (!root) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue
          setActive(Number(entry.target.dataset.index))
        }
      },
      { root, threshold: 0.6 },
    )
    for (const slide of Array.from(root.children)) observer.observe(slide)
    return () => {
      observer.disconnect()
    }
  }, [])

  // Keep the active chip centred in the chip row. Scroll the row itself, never the page:
  // scrollIntoView would also move the window to the carousel.
  useEffect(() => {
    const row = chips.current
    const chip = row?.children[active]
    if (!row || !(chip instanceof HTMLElement)) return
    const left = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2
    if (Math.abs(row.scrollLeft - left) > 1) row.scrollTo({ left, behavior: 'smooth' })
  }, [active])

  const go = (index: number) => {
    const slide = scroller.current?.children[index]
    if (slide instanceof HTMLElement)
      scroller.current?.scrollTo({ left: slide.offsetLeft, behavior: 'smooth' })
  }

  return (
    <div className="flex flex-col gap-4 lg:hidden">
      <div
        ref={chips}
        role="tablist"
        aria-label={home.cardapio.indexLabel}
        className="sticky top-0 z-10 -mx-6 flex [scrollbar-width:none] gap-2 overflow-x-auto bg-canvas px-6 py-3 md:-mx-12 md:px-12"
      >
        {PAGES.map((page, index) => (
          <button
            key={page.slug}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-controls={`cardapio-slide-${page.slug}`}
            onClick={() => {
              go(index)
            }}
            className={cn(
              'min-h-11 shrink-0 rounded-sm border px-3.5 text-label whitespace-nowrap transition-colors duration-(--dur-fast) ease-out',
              index === active
                ? 'border-fg bg-fg text-fg-inverse'
                : 'border-border-subtle text-fg-muted hover:text-fg',
            )}
          >
            {page.name}
          </button>
        ))}
      </div>
      <div
        ref={scroller}
        tabIndex={0}
        aria-label={home.cardapio.overline}
        className="-mx-6 flex snap-x snap-mandatory scroll-px-6 [scrollbar-width:none] gap-3 overflow-x-auto px-6 md:-mx-12 md:scroll-px-12 md:px-12"
      >
        {PAGES.map((page, index) => (
          <div
            key={page.slug}
            id={`cardapio-slide-${page.slug}`}
            role="tabpanel"
            aria-label={page.name}
            data-index={index}
            className="w-[calc(100%-30px)] max-w-98 shrink-0 snap-start overflow-hidden rounded-sm border border-border-subtle"
          >
            <DishPage page={page} index={index} className="min-h-128" />
          </div>
        ))}
      </div>
      <p className="text-caption text-fg-muted">{home.cardapio.disclaimer}</p>
    </div>
  )
}
