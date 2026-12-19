'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Image from 'next/image'
import { useLayoutEffect, useRef } from 'react'

import { home } from '@/content/home'

import { FRAME_COUNT, FRAME_HEIGHT, FRAME_WIDTH, LOGO_BOX, loadFrames } from './frames'

gsap.registerPlugin(ScrollTrigger)

/**
 * O salão: a walk through the room that ends on the logo wall, inside its own panel (storyboard
 * 57:569 phases A–D; lead, 19 Dec: no full-screen takeover and no hand-off into Reservar, which
 * reveals on its own). Desktop only, loaded on demand (SalaoSequenceLoader); GSAP lives only here
 * (ADR-007). The stage replaces the prerendered section and pins for ~2.6 screens:
 * walk (0–78) · the panel whitens and the vector lockup takes over the painted sign (78–100).
 */
const t = home.salao

export type SalaoSequenceProps = {
  /** The prerendered O salão section, hidden while the sequence replaces it. */
  staticId: string
}

// The primary lockup's parts inside its 150 × 132 box (Figma 37:558, same as the footer).
const LOCKUP_ASPECT = 132 / 150

export function SalaoSequence({ staticId }: SalaoSequenceProps) {
  const stage = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const wash = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const lockup = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const staticSection = document.getElementById(staticId)
    const els = {
      stage: stage.current,
      panel: panel.current,
      canvas: canvas.current,
      wash: wash.current,
      labels: labels.current,
      rail: rail.current,
      lockup: lockup.current,
    }
    if (!staticSection || Object.values(els).some((el) => !el)) return
    const {
      stage: stageEl,
      panel: panelEl,
      canvas: canvasEl,
    } = els as {
      [K in keyof typeof els]: NonNullable<(typeof els)[K]>
    }
    const ctx2d = canvasEl.getContext('2d')
    staticSection.hidden = true

    // Canvas: draws the current frame, cover-fitted, only when the frame or the size changes.
    let frame = 0
    const draw = () => {
      const bitmap = store.get(frame)
      if (!bitmap || !ctx2d) return
      const scale = Math.max(canvasEl.width / FRAME_WIDTH, canvasEl.height / FRAME_HEIGHT)
      const w = FRAME_WIDTH * scale
      const h = FRAME_HEIGHT * scale
      ctx2d.drawImage(bitmap, (canvasEl.width - w) / 2, (canvasEl.height - h) / 2, w, h)
    }
    const store = loadFrames(() => {
      draw()
    })

    // Sizes the canvas and places the vector lockup on the painted sign, in panel coordinates.
    const measure = () => {
      const pw = panelEl.offsetWidth
      const ph = panelEl.offsetHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvasEl.width = Math.round(pw * dpr)
      canvasEl.height = Math.round(ph * dpr)
      const k = Math.max(pw / FRAME_WIDTH, ph / FRAME_HEIGHT)
      const ox = (pw - FRAME_WIDTH * k) / 2
      const oy = (ph - FRAME_HEIGHT * k) / 2
      const boxLeft = ox + LOGO_BOX.left * FRAME_WIDTH * k
      const boxRight = ox + LOGO_BOX.right * FRAME_WIDTH * k
      const boxTop = oy + LOGO_BOX.top * FRAME_HEIGHT * k
      const boxBottom = oy + LOGO_BOX.bottom * FRAME_HEIGHT * k
      // The painted sign is wider than the vector lockup: fit by height and centre.
      const lh = Math.min(boxBottom - boxTop, (boxRight - boxLeft) * LOCKUP_ASPECT)
      const lw = lh / LOCKUP_ASPECT
      gsap.set(els.lockup, {
        left: (boxLeft + boxRight) / 2 - lw / 2,
        top: (boxTop + boxBottom) / 2 - lh / 2,
        width: lw,
        height: lh,
      })
      draw()
    }

    const ctx = gsap.context(() => {
      measure()
      const seq = { frame: 0 }
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: stageEl,
            start: 'top top',
            end: () => `+=${window.innerHeight * 2.6}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onRefreshInit: measure,
          },
        })
        // A–B · walk: frames 1 → 156, the rail fills Entrada → Salão → A parede.
        .to(
          seq,
          {
            frame: FRAME_COUNT - 1,
            duration: 78,
            onUpdate: () => {
              const next = Math.round(seq.frame)
              if (next === frame) return
              frame = next
              draw()
            },
          },
          0,
        )
        .fromTo(els.rail, { scaleX: 0 }, { scaleX: 1, duration: 78 }, 0)
        // C–D · the wall, inside the panel: labels fade, the panel whitens, the painted sign
        // becomes the clean lockup (crossfade with a 2 px blur, spec §4b).
        .to(els.labels, { autoAlpha: 0, duration: 6 }, 78)
        .fromTo(
          els.wash,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 12, ease: 'power1.inOut' },
          80,
        )
        .fromTo(
          els.lockup,
          { autoAlpha: 0, filter: 'blur(2px)' },
          { autoAlpha: 1, filter: 'blur(0px)', duration: 12, ease: 'power1.out' },
          86,
        )
        .set({}, {}, 100)
    }, stageEl)

    void Promise.all([store.ready, document.fonts.ready]).then(() => {
      ScrollTrigger.refresh()
    })

    return () => {
      ctx.revert()
      store.dispose()
      staticSection.hidden = false
    }
  }, [staticId])

  return (
    <section
      ref={stage}
      aria-labelledby="home-salao-sequence-title"
      data-section="dark"
      className="flex h-svh items-center px-20"
    >
      <div className="mx-auto grid w-full max-w-320 grid-cols-[584fr_600fr] items-center gap-12 wide:gap-24">
        <div ref={panel} className="relative aspect-[584/697] w-full overflow-hidden">
          <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
          <div
            ref={wash}
            aria-hidden="true"
            className="invisible absolute inset-0 bg-paper-0 opacity-0"
          />
          <div ref={lockup} aria-hidden="true" className="invisible absolute opacity-0">
            {[
              { src: '/brand/lockup-emblem.svg', inset: '8.42% 35% 43.65% 28.04%' },
              { src: '/brand/lockup-wordmark.svg', inset: '72.31% 7.32% 16.58% 7.26%' },
              { src: '/brand/lockup-asiafood.svg', inset: '86.24% 26.32% 7.4% 26.07%' },
            ].map((part) => (
              <span key={part.src} className="absolute" style={{ inset: part.inset }}>
                <Image src={part.src} alt="" fill sizes="300px" />
              </span>
            ))}
          </div>
          <div
            ref={labels}
            className="absolute inset-x-5 bottom-6 flex justify-between text-overline text-fg"
          >
            <span>{t.startLabel}</span>
            <span>{t.endLabel}</span>
          </div>
        </div>
        <div className="flex flex-col gap-7">
          <p className="text-overline text-brand-gold-text">{t.overline}</p>
          <h2 id="home-salao-sequence-title" className="font-serif text-h1 text-fg">
            {t.title[0]}
            <br />
            {t.title[1]}
          </h2>
          <p className="max-w-110 text-fg-muted text-body-l">{t.lead}</p>
          <div aria-hidden="true" className="flex w-full max-w-110 flex-col gap-3.5">
            <div className="relative h-0.5 bg-border-subtle">
              <div ref={rail} className="absolute inset-0 origin-left bg-brand-gold" />
            </div>
            <div className="flex justify-between text-caption text-fg-muted">
              {t.stages.map((stageLabel) => (
                <span key={stageLabel}>{stageLabel}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
