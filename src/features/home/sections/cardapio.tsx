'use client'

import { AnimatePresence, motion } from 'motion/react'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'

import { home } from '@/content/home'
import { cn } from '@/lib/cn'

import { CardapioCarousel } from '../cardapio/carousel'
import { DishPage, PAGES, pageNumber, PhotoPage } from '../cardapio/pages'
import { stagger } from '@/components/reveal/stagger'

/**
 * O cardápio · Figma 36:414 (desktop) / 41:608 (mobile). The menu sits open on page 01; the index
 * (or ← →) changes the page with a fade, scrolling never does (lead, 19 Dec, replacing the
 * scroll-turned booklet of motion-spec §4). In view, the index slides in from the left, staggered,
 * and the menu from the right. Below 1024 px: the carousel with category chips.
 */
const t = home.cardapio
const snappy = { type: 'spring', duration: 0.35, bounce: 0 } as const

export function Cardapio() {
  const [active, setActive] = useState(0)
  const announce = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (announce.current)
      announce.current.textContent = `${pageNumber(active)} / ${pageNumber(PAGES.length - 1)} · ${PAGES[active]?.name ?? ''}`
  }, [active])

  const go = (index: number) => {
    setActive(Math.min(PAGES.length - 1, Math.max(0, index)))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const next = Math.min(
      PAGES.length - 1,
      Math.max(0, active + (event.key === 'ArrowRight' ? 1 : -1)),
    )
    go(next)
    event.currentTarget.querySelectorAll('a')[next]?.focus()
  }

  return (
    <section
      data-reveal
      aria-labelledby="home-cardapio-title"
      className="px-6 py-22 md:px-12 lg:px-20 lg:py-24 wide:py-40"
    >
      <div className="mx-auto flex w-full max-w-320 flex-col gap-7 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 wide:grid-cols-[440fr_784fr] wide:gap-24">
        <div className="flex flex-col gap-7">
          <p className="reveal-left text-overline text-brand-gold-text" style={stagger(0)}>
            {t.overline}
          </p>
          <h2
            id="home-cardapio-title"
            className="reveal-left font-serif text-mobile-h1 text-fg lg:text-h1"
            style={stagger(1)}
          >
            {t.title}
          </h2>
          <p
            className="reveal-left max-w-105 text-fg-muted text-body-m lg:text-body-l"
            style={stagger(2)}
          >
            <span className="lg:hidden">{t.leadMobile}</span>
            <span className="hidden lg:inline">{t.leadDesktop}</span>
          </p>
          <nav aria-label={t.indexLabel} className="hidden lg:block" onKeyDown={onKeyDown}>
            <ul className="reveal-list-left grid grid-cols-2 gap-x-8" style={stagger(3)}>
              {PAGES.map((page, index) => {
                const isActive = index === active
                return (
                  <li key={page.slug}>
                    <a
                      href={`/cardapio#${page.slug}`}
                      aria-controls="home-cardapio-booklet"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(event) => {
                        event.preventDefault()
                        go(index)
                      }}
                      className={cn(
                        'relative flex min-h-11 items-center gap-3 border-t border-border-subtle py-3 transition-colors duration-(--dur-fast) ease-out hover:text-fg',
                        isActive ? 'text-fg' : 'text-fg-muted',
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="home-cardapio-indicator"
                          transition={snappy}
                          aria-hidden="true"
                          className="h-0.5 w-4 shrink-0 bg-brand-gold"
                        />
                      )}
                      <span className={cn('text-caption', isActive && 'text-brand-gold-text')}>
                        {pageNumber(index)}
                      </span>
                      <span className="text-label">{page.name}</span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div
            aria-hidden="true"
            className="reveal-left hidden items-center gap-4 lg:flex"
            style={stagger(8)}
          >
            <span className="text-label text-fg tabular-nums">
              {pageNumber(active)} / {pageNumber(PAGES.length - 1)}
            </span>
            <span className="relative h-0.5 w-40 bg-border-subtle">
              <motion.span
                className="absolute inset-0 origin-left bg-brand-gold"
                initial={false}
                animate={{ scaleX: (active + 1) / PAGES.length }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              />
            </span>
          </div>
          <p ref={announce} aria-live="polite" className="sr-only" />
        </div>

        <div className="reveal-up lg:hidden" style={stagger(3)}>
          <CardapioCarousel />
        </div>

        <div
          id="home-cardapio-booklet"
          className="reveal-right hidden min-w-0 lg:block"
          style={stagger(2)}
        >
          <Scaled>
            <Spread active={active} />
          </Scaled>
          <p className="mt-2 text-caption text-fg-muted lg:pl-[50%]">{t.disclaimer}</p>
        </div>
      </div>
    </section>
  )
}

/** The open menu: photo and dish page of the active category; changing page fades between them. */
function Spread({ active }: { active: number }) {
  const page = PAGES[active]
  if (!page) return null
  return (
    <div className="relative h-155 w-196">
      {/* Page edges under the right page (Figma 36:451–453). */}
      {['top-6.5 left-101', 'top-6 left-100', 'top-5.5 left-99'].map((position) => (
        <div
          key={position}
          aria-hidden="true"
          className={`absolute h-145 w-98 rounded-xs border border-border-subtle bg-surface ${position}`}
        />
      ))}
      <AnimatePresence initial={false}>
        <motion.div
          key={page.slug}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        >
          <div className="absolute top-5 left-0 h-145 w-98 overflow-hidden rounded-xs shadow-booklet">
            <PhotoPage page={page} eager={active === 0} />
          </div>
          <div className="absolute top-5 left-98 h-145 w-98 overflow-hidden rounded-xs shadow-booklet">
            <DishPage page={page} index={active} />
          </div>
        </motion.div>
      </AnimatePresence>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-5 left-1/2 h-145 w-7 -translate-x-1/2 bg-linear-to-r from-transparent via-black/15 to-transparent"
      />
    </div>
  )
}

/**
 * The menu is a fixed 784 × 620 composition (Figma 36:450). Narrower columns (1024–1439 px) get it
 * scaled to fit. Until measured, the box clips so the server HTML never overflows a narrow column.
 */
function Scaled({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState<number | null>(null)
  useEffect(() => {
    const element = box.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setScale(Math.min(1, entry.contentRect.width / 784))
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [])
  return (
    <div
      ref={box}
      className={cn('w-full', scale === null && 'overflow-x-clip')}
      style={{ height: 620 * (scale ?? 1) }}
    >
      <div className="origin-top-left" style={{ transform: `scale(${scale ?? 1})`, width: 784 }}>
        {children}
      </div>
    </div>
  )
}
