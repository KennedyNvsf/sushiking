'use client'

import { AnimatePresence, motion } from 'motion/react'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'

import { home } from '@/content/home'
import { cn } from '@/lib/cn'

import { CardapioCarousel } from '../cardapio/carousel'
import { DishPage, PAGES, pageNumber } from '../cardapio/pages'
import { stagger } from '@/components/reveal/stagger'

/**
 * O cardápio · Figma 36:414 (desktop) / 41:608 (mobile). Desktop keeps the phone/tablet look (lead,
 * 19 Dec): the index on the left, the active category's menu card filling the right half (no photo
 * page). The index (or ← →) changes the card with a fade; scrolling never does. In view, the index
 * slides in from the left, staggered, and the card from the right. Below 1024 px: the carousel.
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
      <div className="mx-auto flex w-full max-w-320 flex-col gap-7 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 wide:gap-24">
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
          <MenuCard active={active} />
          <p className="mt-3 text-caption text-fg-muted">{t.disclaimer}</p>
        </div>
      </div>
    </section>
  )
}

/** The active category's menu card (the carousel's card, at half the section); fades between pages. */
function MenuCard({ active }: { active: number }) {
  const page = PAGES[active]
  if (!page) return null
  return (
    <div className="relative overflow-hidden rounded-sm border border-border-subtle bg-surface">
      <AnimatePresence initial={false} mode="wait">
        <motion.div
          key={page.slug}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
        >
          <DishPage page={page} index={active} className="min-h-120 px-10 pt-12 pb-9 wide:px-12" />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
