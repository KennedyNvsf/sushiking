'use client'

import {
  AnimatePresence,
  motion,
  type MotionValue,
  useMotionValueEvent,
  useTransform,
} from 'motion/react'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'

import { home } from '@/content/home'
import { cn } from '@/lib/cn'

import { activePageAt, Booklet, restProgress } from '../cardapio/booklet'
import { CardapioCarousel } from '../cardapio/carousel'
import { DishPage, PAGES, pageNumber, PhotoPage } from '../cardapio/pages'
import { Pinned } from '../motion/pinned'
import { DESKTOP_MOTION, useMedia } from '../motion/use-media'

/**
 * O cardápio · Figma 36:414 (desktop) / 41:608 (mobile) · motion-spec §4 · storyboard 40:489.
 * Desktop with motion: the section pins for ~9 viewports and scroll turns the booklet's pages; the
 * index follows and jumps (← → too). Desktop without motion (server render, no JS, reduced motion):
 * the open spread, the index works as tabs and pages crossfade (200 ms). Below 1024 px: carousel.
 */
const t = home.cardapio
const TRACK_ID = 'home-cardapio-track'
const snappy = { type: 'spring', duration: 0.35, bounce: 0 } as const

export function Cardapio() {
  const desktop = useMedia(DESKTOP_MOTION)
  return (
    <section aria-labelledby="home-cardapio-title">
      <Pinned
        id={TRACK_ID}
        enabled={desktop}
        viewports={9}
        stageClassName="px-6 py-22 md:px-12 lg:px-20 lg:py-24 wide:py-40"
      >
        {(progress) => <Stage progress={progress} scrubbed={desktop} />}
      </Pinned>
    </section>
  )
}

function Stage({ progress, scrubbed }: { progress: MotionValue<number>; scrubbed: boolean }) {
  const [active, setActive] = useState(0)
  const announce = useRef<HTMLParagraphElement>(null)

  useMotionValueEvent(progress, 'change', (value) => {
    if (scrubbed) setActive(activePageAt(value))
  })

  useEffect(() => {
    if (announce.current)
      announce.current.textContent = `${pageNumber(active)} / ${pageNumber(PAGES.length - 1)} · ${PAGES[active]?.name ?? ''}`
  }, [active])

  const go = (index: number) => {
    const target = Math.min(PAGES.length - 1, Math.max(0, index))
    if (!scrubbed) {
      setActive(target)
      return
    }
    const track = document.getElementById(TRACK_ID)
    if (!track) return
    const rect = track.getBoundingClientRect()
    const top =
      window.scrollY + rect.top + restProgress(target) * (rect.height - window.innerHeight)
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const next = active + (event.key === 'ArrowRight' ? 1 : -1)
    go(next)
    const link =
      event.currentTarget.querySelectorAll('a')[Math.min(PAGES.length - 1, Math.max(0, next))]
    link?.focus()
  }

  const fill = useTransform(progress, (value) => (scrubbed ? value : (active + 1) / PAGES.length))

  return (
    <div className="mx-auto flex w-full max-w-320 flex-col gap-7 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 wide:grid-cols-[440fr_784fr] wide:gap-24">
      <div className="flex flex-col gap-7">
        <p className="text-overline text-brand-gold-text">{t.overline}</p>
        <h2 id="home-cardapio-title" className="font-serif text-mobile-h1 text-fg lg:text-h1">
          {t.title}
        </h2>
        <p className="max-w-105 text-fg-muted text-body-m lg:text-body-l">
          <span className="lg:hidden">{t.leadMobile}</span>
          <span className="hidden lg:inline">{t.leadDesktop}</span>
        </p>
        <nav aria-label={t.indexLabel} className="hidden lg:block" onKeyDown={onKeyDown}>
          <ul className="grid grid-cols-2 gap-x-8">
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
        <div aria-hidden="true" className="hidden items-center gap-4 lg:flex">
          <span className="text-label text-fg tabular-nums">
            {pageNumber(active)} / {pageNumber(PAGES.length - 1)}
          </span>
          <span className="relative h-0.5 w-40 bg-border-subtle">
            <motion.span
              className="absolute inset-0 origin-left bg-brand-gold"
              style={{ scaleX: fill }}
            />
          </span>
          {scrubbed && <span className="text-caption text-fg-muted">{t.progressHint}</span>}
        </div>
        <p ref={announce} aria-live="polite" className="sr-only" />
      </div>

      <CardapioCarousel />

      <div id="home-cardapio-booklet" className="hidden min-w-0 lg:block">
        <Scaled>{scrubbed ? <Booklet progress={progress} /> : <Spread active={active} />}</Scaled>
        <p className="mt-2 text-caption text-fg-muted lg:pl-[50%]">{t.disclaimer}</p>
      </div>
    </div>
  )
}

/** The open spread for the unpinned desktop: photo and dish page of the active category, crossfading. */
function Spread({ active }: { active: number }) {
  const page = PAGES[active]
  if (!page) return null
  return (
    <div className="relative h-155 w-196">
      <AnimatePresence initial={false}>
        <motion.div
          key={page.slug}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <div className="absolute top-5 left-0 h-145 w-98 overflow-hidden rounded-xs shadow-booklet">
            <PhotoPage page={page} eager={active === 0} />
          </div>
          <div className="absolute top-5 left-98 h-145 w-98 overflow-hidden rounded-xs shadow-booklet">
            <DishPage page={page} index={active} />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/**
 * The booklet is a fixed 784 × 620 composition (Figma 36:450). Narrower columns (1024–1439 px) get
 * the same booklet scaled down to fit, rather than a reflowed one.
 */
function Scaled({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  // Null until measured: the server HTML clips the box so the 784 px booklet never overflows a
  // narrower column before hydration.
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
