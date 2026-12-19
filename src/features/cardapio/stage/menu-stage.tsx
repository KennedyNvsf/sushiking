'use client'

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  type Variants,
} from 'motion/react'
import Image from 'next/image'
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'

import { stagger } from '@/components/reveal/stagger'
import { setDarkBand } from '@/components/site/dark-band'
import { cardapio, categoryPhotos, DARK_FROM_SLUG } from '@/content/cardapio'
import { useMedia } from '@/features/home/motion/use-media'
import { cn } from '@/lib/cn'

import type { Menu, MenuCategory } from '../menu'
import { DishDialog, type OpenDish } from './dish-dialog'
import { MenuRow } from './menu-row'
import { CATEGORY_OPENED, categoryIndex, openCategory, useCategoryHash } from './use-category-hash'

/**
 * The /cardapio stage · Figma 112:1755 (desktop), 103:850 (mobile), states 112:981, motion-spec §4d.
 * One category at a time. On a desktop tall enough (PINNED) the stage pins and scrolling pages
 * through the categories, one per scroll step (lead, 19 Dec); after the last one the page carries
 * on to the footer. The index, the chips (phones and tablets) and ← → / ↑ ↓ / Home / End also change
 * it. The category is in the URL hash: clicks push it (back/forward work), scrolling replaces it.
 * Going forward, content leaves upward and enters from below; back mirrors it. From Sobremesas on,
 * the stage crossfades to the dark "Para terminar" palette and the header turns dark with it.
 */
const PINNED = '(min-width: 1024px) and (min-height: 700px)'
/** Scroll distance per category while pinned, in viewport heights. */
const STEP_VH = 0.7
const t = cardapio
const EASE_OUT = [0.23, 1, 0.32, 1] as const
const snappy = { type: 'spring', duration: 0.35, bounce: 0 } as const
const two = (n: number) => String(n).padStart(2, '0')

export function MenuStage({ menu }: { menu: Menu }) {
  const categories = menu.categories
  const slugs = useMemo(() => categories.map((category) => category.slug), [categories])
  const hash = useCategoryHash()
  const hashIndex = categoryIndex(slugs, hash)
  const pinned = useMedia(PINNED)
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  // Pinned: the scroll position inside the track picks the category.
  const [scrollIndex, setScrollIndex] = useState(0)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    if (!pinned) return
    setScrollIndex(
      Math.min(categories.length - 1, Math.max(0, Math.floor(progress * categories.length))),
    )
  })
  const index = pinned ? scrollIndex : hashIndex
  const category = categories[index]

  // Direction of the last change: +1 forward, -1 back (set during render, React's derived-state pattern).
  const [shown, setShown] = useState({ index, direction: 1 })
  if (shown.index !== index) setShown({ index, direction: index > shown.index ? 1 : -1 })
  const direction = shown.direction

  const [dish, setDish] = useState<OpenDish | null>(null)
  const announce = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (announce.current && category) {
      announce.current.textContent = `${two(index + 1)} ${t.rail.of} ${two(categories.length)} · ${category.name}`
    }
  }, [index, category, categories.length])

  const darkFrom = slugs.indexOf(DARK_FROM_SLUG)
  const dark = darkFrom !== -1 && index >= darkFrom

  // Pinned: a click, back/forward or a shared link scrolls to that category's step. Only those
  // events do it: the hash replaced while scrolling (below) must not move the page.
  useEffect(() => {
    if (!pinned) return
    const toHash = () => {
      const element = track.current
      const target = slugs.indexOf(decodeURIComponent(window.location.hash.slice(1)))
      if (!element || target === -1) return
      const step = (element.offsetHeight - window.innerHeight) / slugs.length
      const top = element.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: top + (target + 0.15) * step, behavior: 'instant' })
    }
    toHash()
    window.addEventListener('popstate', toHash)
    window.addEventListener(CATEGORY_OPENED, toHash)
    return () => {
      window.removeEventListener('popstate', toHash)
      window.removeEventListener(CATEGORY_OPENED, toHash)
    }
  }, [pinned, slugs])

  // Pinned: scrolling to another category replaces the hash (no history entry per step).
  const lastScrolled = useRef(scrollIndex)
  useEffect(() => {
    if (!pinned || lastScrolled.current === scrollIndex) return
    lastScrolled.current = scrollIndex
    const slug = slugs[scrollIndex]
    if (slug && window.location.hash !== `#${slug}`) {
      window.history.replaceState(window.history.state, '', `#${slug}`)
    }
  }, [pinned, scrollIndex, slugs])

  // The header turns dark while a dark category is behind it.
  const [underHeader, setUnderHeader] = useState(false)
  useEffect(() => {
    const element = section.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setUnderHeader(entry?.isIntersecting ?? false)
      },
      { rootMargin: '0px 0px -92% 0px' },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [])
  useEffect(() => {
    setDarkBand(dark && underHeader)
  }, [dark, underHeader])
  useEffect(
    () => () => {
      setDarkBand(false)
    },
    [],
  )

  if (!category) return <Empty />

  const go = (next: number) => {
    const target = categories[Math.min(categories.length - 1, Math.max(0, next))]
    if (target) openCategory(target.slug)
  }

  // ← → step (↑ ↓ and PageUp/PageDown too, on the index); Home/End go to the first and last.
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      PageDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
      PageUp: -1,
    }
    let next: number | undefined
    if (event.key in step) next = index + (step[event.key] ?? 0)
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = categories.length - 1
    if (next === undefined) return
    event.preventDefault()
    const clamped = Math.min(categories.length - 1, Math.max(0, next))
    go(clamped)
    event.currentTarget.querySelectorAll<HTMLElement>('[data-category-link]')[clamped]?.focus()
  }

  return (
    <section
      ref={section}
      data-reveal
      data-section={dark ? 'dark' : undefined}
      aria-labelledby="cardapio-title"
      className="border-t border-border-subtle bg-canvas text-fg transition-colors duration-(--dur-sheet) ease-in-out"
    >
      {/* The track gives the pinned stage its scroll length; without JS or below PINNED it has none. */}
      <div
        ref={track}
        style={
          pinned ? { height: `calc(100dvh + ${categories.length * STEP_VH * 100}vh)` } : undefined
        }
      >
        <div className="px-6 pt-10 pb-22 md:px-12 lg:px-20 lg:pt-24 lg:pb-36 pin:sticky pin:top-0 pin:flex pin:h-dvh pin:flex-col pin:justify-center pin:overflow-hidden pin:pt-[calc(var(--site-header-h)+1rem)] pin:pb-4">
          <div className="mx-auto w-full max-w-320 lg:grid lg:grid-cols-[320fr_696fr_136fr] lg:items-start lg:gap-16">
            <Intro categories={categories} index={index} onSelect={go} onKeyDown={onKeyDown} />

            <Chips categories={categories} index={index} onSelect={go} onKeyDown={onKeyDown} />

            <div
              id="cardapio-category"
              role="region"
              aria-label={category.name}
              className="min-w-0"
            >
              <Category
                category={category}
                index={index}
                direction={direction}
                onOpenDish={(itemIndex, trigger) => {
                  setDish({ categoryIndex: index, itemIndex, trigger })
                }}
              />
            </div>

            <Rail categories={categories} index={index} direction={direction} pinned={pinned} />
            <p ref={announce} aria-live="polite" className="sr-only" />
          </div>
        </div>
      </div>

      <DishDialog categories={categories} open={dish} onChange={setDish} />
    </section>
  )
}

function Intro({
  categories,
  index,
  onSelect,
  onKeyDown,
}: {
  categories: MenuCategory[]
  index: number
  onSelect: (index: number) => void
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
}) {
  return (
    <div className="flex flex-col lg:sticky lg:top-32 pin:static">
      <p className="reveal-left text-overline text-brand-gold-text" style={stagger(0)}>
        {t.intro.overline}
      </p>
      <h1
        id="cardapio-title"
        className="reveal-left mt-4 font-serif text-mobile-h1 text-fg lg:mt-6 lg:text-h1"
        style={stagger(1)}
      >
        {t.intro.title}
      </h1>
      <p
        className="reveal-left mt-4 text-fg-muted text-body-m lg:mt-5 lg:text-body-l pin-short:hidden"
        style={stagger(2)}
      >
        <span className="lg:hidden">{t.intro.leadMobile}</span>
        <span className="hidden lg:inline">{t.intro.leadDesktop}</span>
      </p>
      <nav
        aria-label={t.intro.indexLabel}
        className="hidden lg:mt-10 lg:block"
        onKeyDown={onKeyDown}
      >
        <ul className="reveal-list-left border-b border-border-subtle" style={stagger(3)}>
          {categories.map((category, i) => {
            const active = i === index
            return (
              <li key={category.slug}>
                <a
                  data-category-link
                  href={`#${category.slug}`}
                  aria-controls="cardapio-category"
                  aria-current={active ? 'true' : undefined}
                  onClick={(event) => {
                    event.preventDefault()
                    onSelect(i)
                  }}
                  className={cn(
                    'relative flex min-h-11 items-center gap-3 border-t border-border-subtle py-3 transition-colors duration-(--dur-fast) ease-out hover:text-fg pin:min-h-9 pin:py-2',
                    active ? 'text-fg' : 'text-fg-muted',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="cardapio-index-marker"
                      transition={snappy}
                      aria-hidden="true"
                      className="h-0.5 w-4 shrink-0 bg-brand-gold"
                    />
                  )}
                  <span
                    className={cn('text-caption tabular-nums', active && 'text-brand-gold-text')}
                  >
                    {two(i + 1)}
                  </span>
                  <span className="text-label">{category.name}</span>
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
      <p className="reveal-left mt-6 hidden text-caption text-fg-muted lg:block" style={stagger(5)}>
        {t.intro.disclaimer}
      </p>
    </div>
  )
}

/** Phones and tablets: the category chips (4 px radius, not pills) with the count and a gold track. */
function Chips({
  categories,
  index,
  onSelect,
  onKeyDown,
}: {
  categories: MenuCategory[]
  index: number
  onSelect: (index: number) => void
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
}) {
  const row = useRef<HTMLUListElement>(null)

  // Centre a chip by scrolling the row only (scrollIntoView would move the page): the active one,
  // and any chip that takes keyboard focus, so it never sits half under the counter.
  const centre = (chip: Element | undefined, behavior: ScrollBehavior) => {
    const list = row.current
    if (!list || !(chip instanceof HTMLElement)) return
    list.scrollTo({ left: chip.offsetLeft - list.clientWidth / 2 + chip.clientWidth / 2, behavior })
  }
  useEffect(() => {
    centre(row.current?.children[index], 'smooth')
  }, [index])

  return (
    <nav
      aria-label={t.intro.indexLabel}
      className="reveal-up -mx-6 mt-8 border-y border-border-subtle md:-mx-12 lg:hidden"
      style={stagger(3)}
      onKeyDown={onKeyDown}
    >
      <div className="flex items-center gap-4 pr-6 md:pr-12">
        <ul
          ref={row}
          className="flex min-w-0 flex-1 [scrollbar-width:none] gap-2 overflow-x-auto py-3 pl-6 md:pl-12"
        >
          {categories.map((category, i) => {
            const active = i === index
            return (
              <li
                key={category.slug}
                className="shrink-0"
                onFocus={(event) => {
                  // Keyboard focus only: on a tap the chip would slide out from under the finger.
                  if (event.target.matches(':focus-visible')) centre(event.currentTarget, 'instant')
                }}
              >
                <a
                  data-category-link
                  href={`#${category.slug}`}
                  aria-controls="cardapio-category"
                  aria-current={active ? 'true' : undefined}
                  onClick={(event) => {
                    event.preventDefault()
                    onSelect(i)
                  }}
                  className={cn(
                    'flex min-h-11 items-center rounded-sm border px-4 text-label whitespace-nowrap transition-colors duration-(--dur-fast) ease-out',
                    active
                      ? 'border-fg bg-fg text-fg-inverse'
                      : 'border-border-subtle text-fg hover:border-fg',
                  )}
                >
                  {category.name}
                </a>
              </li>
            )
          })}
        </ul>
        <p
          aria-hidden="true"
          className="flex shrink-0 items-baseline gap-1 border-l border-border-subtle pl-4"
        >
          <span className="font-sans tabular-nums text-h4">{two(index + 1)}</span>
          <span className="text-caption text-fg-muted tabular-nums">/{two(categories.length)}</span>
        </p>
      </div>
      <div aria-hidden="true" className="relative h-0.5">
        <motion.span
          className="absolute inset-0 origin-left bg-brand-gold"
          initial={false}
          animate={{ scaleX: (index + 1) / categories.length }}
          transition={{ duration: 0.32, ease: EASE_OUT }}
        />
      </div>
    </nav>
  )
}

function Category({
  category,
  index,
  direction,
  onOpenDish,
}: {
  category: MenuCategory
  index: number
  direction: number
  onOpenDish: (itemIndex: number, trigger: HTMLButtonElement) => void
}) {
  const reduced = useReducedMotion() ?? false
  const photo = categoryPhotos[category.slug]

  // The outgoing category fades as one block, drifting 12 px the way you travel with a 2 px blur
  // (200 ms). The incoming one rises from the other side, title first, rows 40 ms apart (320 ms).
  // Reduced motion: a 150 ms crossfade, no drift or blur.
  const block: Variants = {
    from: { opacity: 1 },
    in: { opacity: 1, y: 0, filter: 'blur(0px)' },
    out: (d: number) =>
      reduced
        ? { opacity: 0, transition: { duration: 0.15 } }
        : {
            opacity: 0,
            y: -12 * d,
            filter: 'blur(2px)',
            transition: { duration: 0.2, ease: EASE_OUT },
          },
  }
  const rise = (delay: number): Variants => ({
    from: reduced ? { opacity: 0 } : { opacity: 0, y: 12 * direction },
    in: {
      opacity: 1,
      y: 0,
      transition: reduced ? { duration: 0.15 } : { duration: 0.32, ease: EASE_OUT, delay },
    },
  })

  return (
    <div className="reveal-right mt-8 lg:mt-0" style={stagger(2)}>
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={category.slug}
          custom={direction}
          initial="from"
          animate="in"
          exit="out"
          variants={block}
        >
          <motion.h2 variants={rise(0.12)} className="flex items-baseline gap-4">
            <span className="text-overline text-brand-gold-text tabular-nums">
              {two(index + 1)}
            </span>
            <span className="font-serif text-mobile-h2 text-fg lg:text-h2">{category.name}</span>
          </motion.h2>
          {category.description && (
            <motion.p variants={rise(0.16)} className="mt-3 max-w-150 text-fg-muted text-body-m">
              {category.description}
            </motion.p>
          )}

          {photo && (
            <motion.div
              variants={{
                from: reduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 },
                in: {
                  opacity: 1,
                  scale: 1,
                  transition: reduced
                    ? { duration: 0.15 }
                    : { duration: 0.45, ease: EASE_OUT, delay: 0.08 },
                },
              }}
              className="relative mt-6 aspect-[342/240] w-full overflow-hidden bg-surface md:hidden lg:block lg:aspect-auto lg:h-90 pin:h-[min(360px,30dvh)]"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1440px) 720px, (min-width: 1024px) 50vw, 100vw"
                className="object-cover"
                preload={index === 0}
              />
            </motion.div>
          )}

          <ul
            className={cn('border-b border-border-subtle', photo ? 'mt-2 md:mt-6 lg:mt-2' : 'mt-6')}
          >
            {category.items.map((item, i) => (
              <motion.li
                key={item.id}
                variants={rise(0.2 + i * 0.04)}
                className="border-t border-border-subtle"
              >
                <MenuRow
                  item={item}
                  onOpen={(trigger) => {
                    onOpenDish(i, trigger)
                  }}
                />
              </motion.li>
            ))}
          </ul>
          <p className="mt-4 text-caption text-fg-muted lg:hidden">{t.intro.disclaimer}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/** Desktop progress rail: "A folhear", the rolling numeral, "de 08", the name and the gold track. */
function Rail({
  categories,
  index,
  direction,
  pinned,
}: {
  categories: MenuCategory[]
  index: number
  direction: number
  pinned: boolean
}) {
  const reduced = useReducedMotion() ?? false
  const progress = (index + 1) / categories.length
  const name = categories[index]?.name ?? ''
  const roll = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { y: `${100 * direction}%`, opacity: 0 },
        animate: { y: '0%', opacity: 1 },
        exit: { y: `${-100 * direction}%`, opacity: 0 },
      }

  return (
    <div
      aria-hidden="true"
      className="reveal-right hidden flex-col lg:sticky lg:top-32 lg:flex pin:static"
      style={stagger(4)}
    >
      <p className="text-overline text-brand-gold-text">{t.rail.overline}</p>
      <div className="relative mt-4 h-22 overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.p
            key={index}
            {...roll}
            transition={{ duration: reduced ? 0.15 : 0.32, ease: EASE_OUT }}
            className="text-numeral text-fg"
          >
            {two(index + 1)}
          </motion.p>
        </AnimatePresence>
      </div>
      <p className="text-fg-muted tabular-nums text-body-l">
        {t.rail.of} {two(categories.length)}
      </p>
      <p className="mt-5 text-label text-fg">{name}</p>
      <div className="relative mt-6 h-80 w-0.5 bg-border-subtle">
        <motion.span
          className="absolute inset-0 origin-top bg-brand-gold"
          initial={false}
          animate={{ scaleY: progress }}
          transition={snappy}
        />
        <motion.span
          className="absolute -left-0.75 size-2 rounded-full bg-brand-gold"
          initial={false}
          animate={{ y: progress * 320 - 4 }}
          transition={snappy}
        />
      </div>
      <p className="mt-5 text-caption text-fg-muted">{pinned ? t.rail.scrollHint : t.rail.hint}</p>
    </div>
  )
}

function Empty() {
  return (
    <section
      aria-labelledby="cardapio-title"
      className="px-6 pt-10 pb-22 md:px-12 lg:px-20 lg:pt-24 lg:pb-36"
    >
      <div className="mx-auto max-w-320">
        <p className="text-overline text-brand-gold-text">{t.intro.overline}</p>
        <h1
          id="cardapio-title"
          className="mt-4 font-serif text-mobile-h1 text-fg lg:mt-6 lg:text-h1"
        >
          {t.intro.title}
        </h1>
        <div className="mt-10 max-w-150 border-y border-border-subtle py-6">
          <p className="text-fg text-body-l">{t.empty.title}</p>
          <p className="mt-2 text-fg-muted text-body-m">{t.empty.body}</p>
        </div>
      </div>
    </section>
  )
}
