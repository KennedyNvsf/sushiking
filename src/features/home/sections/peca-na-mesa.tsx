'use client'

import { type MotionValue, useMotionValueEvent } from 'motion/react'
import { useState } from 'react'

import { home } from '@/content/home'
import { cn } from '@/lib/cn'

import { PhoneMock } from '../illustrations/phone-mock'
import { segment } from '../motion/ease'
import { Pinned } from '../motion/pinned'
import { DESKTOP_MOTION, useMedia } from '../motion/use-media'

/**
 * Peça na mesa · Figma 37:443 (desktop) / 41:666 (mobile) · motion-spec §3 row 7.
 * Desktop with motion: the section pins briefly and scroll advances the four steps; the active row
 * turns ink and the phone swaps to match. The rows are buttons too (tapping one jumps there).
 * Without the pin (phones, no JS, reduced motion) the rows switch the phone on tap; step 02 shows
 * by default, as drawn. Phones show the phone alone at 82 % (Figma 41:679).
 */
const t = home.pecaNaMesa
const TRACK_ID = 'home-peca-track'
const STEPS = t.steps.length

export function PecaNaMesa() {
  const desktop = useMedia(DESKTOP_MOTION)
  return (
    <section aria-labelledby="home-peca-title">
      <Pinned
        id={TRACK_ID}
        enabled={desktop}
        viewports={3.5}
        stageClassName="px-6 py-22 md:px-12 lg:px-20 lg:py-24 wide:py-25"
      >
        {(progress) => <Stage progress={progress} scrubbed={desktop} />}
      </Pinned>
    </section>
  )
}

const stepAt = (value: number) =>
  Math.min(STEPS - 1, Math.floor(segment(value, 0.04, 0.96) * STEPS))

function Stage({ progress, scrubbed }: { progress: MotionValue<number>; scrubbed: boolean }) {
  const [step, setStep] = useState<number>(t.activeStep)

  useMotionValueEvent(progress, 'change', (value) => {
    if (scrubbed) setStep(stepAt(value))
  })

  const choose = (index: number) => {
    if (!scrubbed) {
      setStep(index)
      return
    }
    const track = document.getElementById(TRACK_ID)
    if (!track) return
    const rect = track.getBoundingClientRect()
    const at = 0.04 + ((index + 0.5) / STEPS) * 0.92
    window.scrollTo({
      top: window.scrollY + rect.top + at * (rect.height - window.innerHeight),
      behavior: 'smooth',
    })
  }

  return (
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
                className="border-t border-border-subtle"
              >
                <button
                  type="button"
                  onClick={() => {
                    choose(index)
                  }}
                  className={cn(
                    'flex w-full items-baseline gap-4 py-4 text-left transition-colors duration-(--dur-base) ease-out lg:py-5',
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
  )
}
