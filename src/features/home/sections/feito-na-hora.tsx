'use client'

import { motion, type MotionValue, useMotionTemplate, useScroll, useTransform } from 'motion/react'
import Image from 'next/image'
import { useRef } from 'react'

import { home } from '@/content/home'

import { segment } from '../motion/ease'
import { Pinned } from '../motion/pinned'
import { DESKTOP_MOTION, MOTION_OK, useMedia } from '../motion/use-media'

/**
 * Feito na hora · Figma 35:455 (desktop) / 41:598 (mobile) · motion-spec §3 row 3.
 * Desktop: the section pins for ~1.2 viewports and scroll moves the wipe left to right, from Cru to
 * Braseado (clip-path on the seared layer; the gold line is the wipe edge), with the rail filling
 * Cru → Maçarico → Braseado. Scrolling up un-sears the plate. Phones: the same wipe, scrubbed while
 * the photo crosses the screen, without a pin. Server render and no-JS: the drawn frame (56 % / 50 %).
 * Reduced motion: the seared photo with the raw one beside it.
 */
const t = home.feitoNaHora
const SIZES = '(min-width: 1440px) 584px, (min-width: 1024px) 45vw, (min-width: 768px) 600px, 100vw'

export function FeitoNaHora() {
  const desktop = useMedia(DESKTOP_MOTION)
  return (
    <section data-section="dark" aria-labelledby="home-feito-title">
      <Pinned
        enabled={desktop}
        viewports={2.2}
        stageClassName="px-6 py-22 md:px-12 lg:px-20 lg:py-24 wide:py-36"
      >
        {(progress) => <Stage pinnedProgress={progress} desktop={desktop} />}
      </Pinned>
    </section>
  )
}

function Stage({
  pinnedProgress,
  desktop,
}: {
  pinnedProgress: MotionValue<number>
  desktop: boolean
}) {
  const motionOk = useMedia(MOTION_OK)
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const figure = useRef<HTMLElement>(null)
  const { scrollYProgress: passing } = useScroll({
    target: figure,
    offset: ['start end', 'end start'],
  })

  // 0 = raw, 1 = seared.
  const seared = useTransform(() => {
    if (!motionOk) return desktop ? 0.44 : 0.5
    return desktop ? segment(pinnedProgress.get(), 0.08, 0.92) : segment(passing.get(), 0.3, 0.65)
  })
  // Before hydration motionOk is false and the drawn frame shows: 56 % desktop, 50 % phones (CSS).
  // The wipe travels left to right (lead, 19 Dec): the seared photo grows from the left edge.
  const edge = useTransform(seared, (value) => value * 100)
  const rightInset = useTransform(seared, (value) => (1 - value) * 100)
  const clipPath = useMotionTemplate`inset(0 ${rightInset}% 0 0)`
  const left = useMotionTemplate`${edge}%`
  const railScale = useTransform(() => (motionOk ? seared.get() : 250 / 440))

  return (
    <div className="mx-auto flex w-full max-w-320 flex-col gap-6 lg:grid lg:grid-cols-[600fr_584fr] lg:items-center lg:gap-12 wide:gap-24">
      <div className="flex flex-col gap-6 lg:gap-7">
        <p className="text-overline text-brand-gold-text">{t.overline}</p>
        <h2 id="home-feito-title" className="font-serif text-mobile-h2 text-fg lg:text-h1">
          {t.title[0]}
          <br />
          {t.title[1]}
        </h2>
        <p className="max-w-110 text-fg-muted text-body-m lg:text-body-l">
          <span className="lg:hidden">{t.leadMobile}</span>
          <span className="hidden lg:inline">{t.leadDesktop}</span>
        </p>
        <div aria-hidden="true" className="hidden w-full max-w-110 flex-col gap-3.5 lg:flex">
          <div className="relative h-0.5 bg-border-subtle">
            <motion.div
              className="absolute inset-0 origin-left bg-brand-gold"
              style={{ scaleX: railScale }}
            />
          </div>
          <div className="flex justify-between text-caption text-fg-muted">
            {t.stages.map((stage) => (
              <span key={stage}>{stage}</span>
            ))}
          </div>
        </div>
      </div>

      {reduced ? (
        <figure className="grid w-full grid-cols-2 gap-2 md:max-w-150 lg:max-w-none">
          {[
            { src: '/images/home/feito-na-hora-cru.jpg', alt: t.rawAlt, label: t.rawLabel },
            {
              src: '/images/home/feito-na-hora-braseado.jpg',
              alt: t.searedAlt,
              label: t.searedLabel,
            },
          ].map((photo) => (
            <div key={photo.src} className="relative aspect-[292/697] overflow-hidden">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1024px) 22vw, 50vw"
                className="object-cover"
              />
              <span className="absolute bottom-6 left-4 text-overline text-fg">{photo.label}</span>
            </div>
          ))}
        </figure>
      ) : (
        <figure
          ref={figure}
          className="relative aspect-[584/697] w-full overflow-hidden [--split:50%] md:max-w-150 lg:max-w-none lg:[--split:56%]"
        >
          <Image
            src="/images/home/feito-na-hora-cru.jpg"
            alt={t.rawAlt}
            fill
            sizes={SIZES}
            className="object-cover"
          />
          <motion.div
            className="absolute inset-0 [clip-path:inset(0_0_0_var(--split))]"
            style={motionOk ? { clipPath } : undefined}
          >
            <Image
              src="/images/home/feito-na-hora-braseado.jpg"
              alt={t.searedAlt}
              fill
              sizes={SIZES}
              className="object-cover"
            />
          </motion.div>
          <motion.div
            aria-hidden="true"
            className="absolute inset-y-0 left-(--split) w-0.5 -translate-x-1/2 bg-brand-gold"
            style={motionOk ? { left } : undefined}
          />
          {/* With the wipe, the seared side is on the left; the drawn frame keeps Cru on the left. */}
          <figcaption className="absolute inset-x-4 bottom-6 flex justify-between text-overline text-fg lg:inset-x-5">
            <span>{motionOk ? t.searedLabel : t.rawLabel}</span>
            <span>{motionOk ? t.rawLabel : t.searedLabel}</span>
          </figcaption>
        </figure>
      )}
    </div>
  )
}
