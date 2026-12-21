'use client'

import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { home } from '@/content/home'
import { cn } from '@/lib/cn'

import { PhoneMock } from '../illustrations/phone-mock'

/**
 * Not rendered: QR ordering is a later scope (#59). Kept to restore with it (re-add <PecaNaMesa />
 * to src/app/(site)/page.tsx).
 *
 * Peça na mesa · Figma 37:443 (desktop) / 41:666 (mobile). While the section is in view, the four
 * steps play on a loop (lead, 19 Dec: a loop, not scroll-driven): the active row turns ink and the
 * phone swaps screens (crossfade + 8 px rise, 240 ms). The rows are buttons; tapping one jumps the
 * loop there. Paused off screen and in a hidden tab. Reduced motion: no loop, step 02 as drawn,
 * rows still switch the phone. Phones show the phone alone at 82 % (Figma 41:679).
 */
const t = home.pecaNaMesa
const STEPS = t.steps.length
const STEP_MS = 3200

const subscribeVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)
  return () => {
    document.removeEventListener('visibilitychange', onChange)
  }
}

export function PecaNaMesa() {
  const section = useRef<HTMLElement>(null)
  const inView = useInView(section, { amount: 0.4 })
  const reduced = useReducedMotion()
  const visible = useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === 'visible',
    () => false,
  )
  const [step, setStep] = useState<number>(t.activeStep)
  // Bumped on every tap so the timer restarts from the chosen step.
  const [cycle, setCycle] = useState(0)

  const looping = inView && !reduced && visible

  useEffect(() => {
    if (!looping) return
    const timer = window.setTimeout(() => {
      setStep((current) => (current + 1) % STEPS)
    }, STEP_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [looping, step, cycle])

  return (
    <section
      ref={section}
      aria-labelledby="home-peca-title"
      className="px-6 py-22 md:px-12 lg:px-20 lg:py-24 wide:py-25"
    >
      <div className="mx-auto flex w-full max-w-320 flex-col-reverse gap-6 lg:grid lg:grid-cols-[640fr_560fr] lg:items-center lg:gap-12 wide:gap-24">
        <div className="flex justify-center">
          <div className="h-143.5 lg:h-auto wide:hidden">
            <PhoneMock variant="phone" step={step} className="origin-top scale-82 lg:scale-100" />
          </div>
          <PhoneMock step={step} className="hidden wide:block" />
        </div>
        <div className="flex flex-col gap-6">
          <p className="text-overline text-brand-gold-text">{t.overline}</p>
          <h2 id="home-peca-title" className="font-serif text-mobile-h1 text-fg lg:text-h1">
            {t.title[0]}
            <br />
            {t.title[1]}
          </h2>
          <p className="max-w-115 text-fg-muted text-body-m lg:text-body-l">{t.lead}</p>
          <ol className="mt-2 border-b border-border-subtle lg:mt-8">
            {t.steps.map((item, index) => {
              const active = index === step
              return (
                <li
                  key={item.number}
                  aria-current={active ? 'step' : undefined}
                  className="relative border-t border-border-subtle"
                >
                  {/* The loop's clock: the active step's rule fills while it plays. */}
                  {active && looping && (
                    <motion.span
                      key={`${step}-${cycle}`}
                      aria-hidden="true"
                      className="absolute -top-px left-0 h-px w-full origin-left bg-brand-gold"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: STEP_MS / 1000, ease: 'linear' }}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setStep(index)
                      setCycle((value) => value + 1)
                    }}
                    className={cn(
                      'flex w-full items-baseline gap-4 py-4 text-left transition-colors duration-(--dur-sheet) ease-out lg:py-5',
                      active ? 'text-fg' : 'text-fg-muted hover:text-fg',
                    )}
                  >
                    <span
                      className={cn(
                        'w-7 shrink-0 text-caption transition-colors duration-(--dur-base) ease-out',
                        active && 'text-brand-gold-text',
                      )}
                    >
                      {item.number}
                    </span>
                    <span className="text-h4">{item.title}</span>
                    <span
                      className={cn(
                        'text-overline transition-colors duration-(--dur-base) ease-out',
                        active && 'text-brand-gold-text',
                      )}
                    >
                      {item.tag}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <p className="max-w-115 text-fg-muted text-body-s">{t.note}</p>
        </div>
      </div>
    </section>
  )
}
