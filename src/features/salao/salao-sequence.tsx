'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Image from 'next/image'
import { useLayoutEffect, useRef } from 'react'

import { home } from '@/content/home'

import { FRAME_COUNT, FRAME_HEIGHT, FRAME_WIDTH, LOGO_BOX, loadFrames } from './frames'

gsap.registerPlugin(ScrollTrigger)

/**
 * O salão: walk through the room, land on the wall, hand the emblem to Reservar (motion-spec §4b,
 * storyboard 57:569, ADR-007). Desktop only, loaded on demand (SalaoSequenceLoader). GSAP lives only
 * here; it pins the wrapper that holds this stage and the Reservar section, so Reservar can rise
 * underneath and the emblem can land on its real ring. Phases on a 0–100 timeline scrubbed over
 * ~420vh: walk (0–60) · expand (60–72) · lockup (72–82) · fly (82–96) · handoff (96–100).
 */
const t = home.salao

export type SalaoSequenceProps = {
  /** The element pinned for the whole sequence: holds the static O salão section and Reservar. */
  wrapperId: string
  /** The prerendered O salão section, hidden while the sequence replaces it. */
  staticId: string
  reservarId: string
  ringId: string
}

// The primary lockup's parts inside its 150 × 132 box (Figma 37:558, same as the footer).
const LOCKUP_ASPECT = 132 / 150
const EMBLEM_INSET = { top: 0.0842, right: 0.35, bottom: 0.4365, left: 0.2804 }
// The emblem's gold circle inside the emblem drawing (55.43 × 63.30 units): centre and radius,
// stroked so that it is exactly the Reservar ring (28 px, 2 px stroke) when it lands.
const EMBLEM_W = 55.4345
const EMBLEM_H = 63.2965
const CIRCLE_CY = 35.6

export function SalaoSequence({ wrapperId, staticId, reservarId, ringId }: SalaoSequenceProps) {
  const stage = useRef<HTMLElement>(null)
  const dark = useRef<HTMLDivElement>(null)
  const wash = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const lockup = useRef<HTMLDivElement>(null)
  const emblem = useRef<HTMLDivElement>(null)
  const emblemArt = useRef<HTMLDivElement>(null)
  const flyRing = useRef<SVGSVGElement>(null)
  const wordmark = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const wrapper = document.getElementById(wrapperId)
    const staticSection = document.getElementById(staticId)
    const reservar = document.getElementById(reservarId)
    const ring = document.getElementById(ringId)
    const els = {
      stage: stage.current,
      dark: dark.current,
      wash: wash.current,
      panel: panel.current,
      canvas: canvas.current,
      copy: copy.current,
      labels: labels.current,
      rail: rail.current,
      lockup: lockup.current,
      emblem: emblem.current,
      emblemArt: emblemArt.current,
      flyRing: flyRing.current,
      wordmark: wordmark.current,
    }
    if (!wrapper || !staticSection || !reservar || !ring || Object.values(els).some((el) => !el))
      return
    const {
      stage: stageEl,
      panel: panelEl,
      canvas: canvasEl,
    } = els as { [K in keyof typeof els]: NonNullable<(typeof els)[K]> }
    const ctx2d = canvasEl.getContext('2d')

    staticSection.hidden = true
    reservar.dataset.revealHold = ''
    delete reservar.dataset.revealed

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
    const sizeCanvas = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvasEl.width = Math.round(panelEl.offsetWidth * dpr)
      canvasEl.height = Math.round(panelEl.offsetHeight * dpr)
      draw()
    }

    // Geometry in stage coordinates, from layout offsets (unaffected by the transforms we animate).
    const m = { s: 1, dx: 0, dy: 0, flyX: 0, flyY: 0, flyScale: 1 }
    const offsetIn = (el: HTMLElement, ancestor: HTMLElement) => {
      let x = 0
      let y = 0
      for (
        let node: HTMLElement | null = el;
        node && node !== ancestor;
        node = node.offsetParent as HTMLElement | null
      ) {
        x += node.offsetLeft
        y += node.offsetTop
      }
      return { x, y }
    }
    const measure = () => {
      const vw = stageEl.offsetWidth
      const vh = stageEl.offsetHeight
      const { x: px, y: py } = offsetIn(panelEl, stageEl)
      const pw = panelEl.offsetWidth
      const ph = panelEl.offsetHeight
      // FLIP: the panel grows from its slot to cover the viewport.
      m.s = Math.max(vw / pw, vh / ph)
      m.dx = vw / 2 - (px + pw / 2)
      m.dy = vh / 2 - (py + ph / 2)
      // Where the painted logo lands on screen once the panel covers the viewport.
      const k = Math.max(pw / FRAME_WIDTH, ph / FRAME_HEIGHT)
      const ox = (pw - FRAME_WIDTH * k) / 2
      const oy = (ph - FRAME_HEIGHT * k) / 2
      const toScreenX = (fx: number) => vw / 2 + (ox + fx * FRAME_WIDTH * k - pw / 2) * m.s
      const toScreenY = (fy: number) => vh / 2 + (oy + fy * FRAME_HEIGHT * k - ph / 2) * m.s
      // The painted sign is wider than the vector lockup: fit by height (the emblem matches) and centre.
      const boxLeft = toScreenX(LOGO_BOX.left)
      const boxRight = toScreenX(LOGO_BOX.right)
      const boxTop = toScreenY(LOGO_BOX.top)
      const boxBottom = toScreenY(LOGO_BOX.bottom)
      const lh = Math.min(boxBottom - boxTop, (boxRight - boxLeft) * LOCKUP_ASPECT)
      const lw = lh / LOCKUP_ASPECT
      const left = (boxLeft + boxRight) / 2 - lw / 2
      const centerY = (boxTop + boxBottom) / 2
      gsap.set(els.lockup, { left, top: centerY - lh / 2, width: lw, height: lh })
      // The emblem's circle centre, then the flight onto the Reservar ring (same pinned coordinates).
      const ew = lw * (1 - EMBLEM_INSET.left - EMBLEM_INSET.right)
      const ex = left + lw * EMBLEM_INSET.left
      const ey = centerY - lh / 2 + lh * EMBLEM_INSET.top
      const cx = ex + ew / 2
      const cy = ey + (ew / EMBLEM_W) * CIRCLE_CY
      const ringBox = ring.getBoundingClientRect()
      const wrapperBox = wrapper.getBoundingClientRect()
      m.flyX = ringBox.left - wrapperBox.left + ringBox.width / 2 - cx
      m.flyY = ringBox.top - wrapperBox.top + ringBox.height / 2 - cy
      m.flyScale = ringBox.width / ew
      sizeCanvas()
    }

    let reservarShown = false
    let sequence: gsap.core.Timeline | undefined
    const ctx = gsap.context(() => {
      measure()
      gsap.set(els.emblem, { transformOrigin: `50% ${(CIRCLE_CY / EMBLEM_H) * 100}%` })
      const seq = { frame: 0 }
      const timeline = (sequence = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: () => `+=${window.innerHeight * 3.2}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onRefreshInit: measure,
          // Scroll progress, not the smoothed timeline time: it is current on every scroll event.
          onUpdate: (self) => {
            const show = self.progress >= 0.82
            if (show === reservarShown) return
            reservarShown = show
            if (show) reservar.dataset.revealed = ''
            else delete reservar.dataset.revealed
          },
        },
      }))
      timeline
        // A–B · walk: frames 1 → 156, the rail fills Entrada → Salão → A parede.
        .to(
          seq,
          {
            frame: FRAME_COUNT - 1,
            duration: 60,
            onUpdate: () => {
              const next = Math.round(seq.frame)
              if (next === frame) return
              frame = next
              draw()
            },
          },
          0,
        )
        .fromTo(els.rail, { scaleX: 0 }, { scaleX: 1, duration: 60 }, 0)
        // C · the wall: the panel grows to the viewport, copy and labels fade, the wash rises.
        .to(
          panelEl,
          { x: () => m.dx, y: () => m.dy, scale: () => m.s, duration: 12, ease: 'power2.inOut' },
          60,
        )
        .to([els.copy, els.labels], { autoAlpha: 0, duration: 6 }, 60)
        .fromTo(els.wash, { yPercent: 100 }, { yPercent: 0, duration: 12, ease: 'power2.out' }, 60)
        .set(els.dark, { autoAlpha: 0 }, 72)
        // D · lockup: the photo crossfades to the vector lockup on the painted logo (2 px blur).
        .to(panelEl, { autoAlpha: 0, filter: 'blur(2px)', duration: 10 }, 72)
        .fromTo(
          els.lockup,
          { autoAlpha: 0, filter: 'blur(2px)' },
          { autoAlpha: 1, filter: 'blur(0px)', duration: 10 },
          72,
        )
        // E · fly: the wordmark fades; the emblem arcs to the Reservar ring; crown and fish fade at
        // 60 % of the flight so only the gold circle lands; the wash clears and Reservar rises.
        .to(els.wordmark, { autoAlpha: 0, duration: 4 }, 82)
        .to(els.emblem, { x: () => m.flyX, duration: 14, ease: 'power1.inOut' }, 82)
        .to(els.emblem, { y: () => m.flyY, duration: 14, ease: 'power2.in' }, 82)
        .to(els.emblem, { scale: () => m.flyScale, duration: 14, ease: 'power2.inOut' }, 82)
        .fromTo(els.flyRing, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2 }, 82 + 14 * 0.5)
        .to(els.emblemArt, { autoAlpha: 0, duration: 2 }, 82 + 14 * 0.6)
        .to(els.wash, { autoAlpha: 0, duration: 8 }, 86)
        // F · handoff: the flying circle sits on the real ring; swap in one frame and unpin.
        .set([els.flyRing, stageEl], { autoAlpha: 0 }, 99.9)
        .set({}, {}, 100)
    }, stageEl)

    // Keyboard and assistive tech: focus entering Reservar skips past the pin (spec §4b), so a
    // focused control is never under the stage.
    const skipToEnd = () => {
      const trigger = sequence?.scrollTrigger
      if (!sequence || !trigger || trigger.progress >= 1) return
      window.scrollTo({ top: trigger.end, behavior: 'instant' })
      trigger.getTween().progress(1)
      sequence.progress(1)
      reservarShown = true
      reservar.dataset.revealed = ''
    }
    reservar.addEventListener('focusin', skipToEnd)

    void Promise.all([store.ready, document.fonts.ready]).then(() => {
      ScrollTrigger.refresh()
    })

    return () => {
      reservar.removeEventListener('focusin', skipToEnd)
      ctx.revert()
      store.dispose()
      staticSection.hidden = false
      delete reservar.dataset.revealHold
      reservar.dataset.revealed = ''
    }
  }, [wrapperId, staticId, reservarId, ringId])

  return (
    <section
      ref={stage}
      aria-labelledby="home-salao-sequence-title"
      data-section="dark"
      className="absolute inset-x-0 top-0 z-20 h-svh overflow-hidden bg-transparent!"
    >
      <div ref={dark} aria-hidden="true" className="absolute inset-0 bg-ink-900" />
      <div ref={wash} aria-hidden="true" className="absolute inset-0 bg-paper-0" />
      <div className="relative flex h-full items-center px-20">
        <div className="mx-auto grid w-full max-w-320 grid-cols-[584fr_600fr] items-center gap-12 wide:gap-24">
          <div
            ref={panel}
            className="relative aspect-[584/697] w-full origin-center overflow-hidden"
          >
            <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
            <div
              ref={labels}
              className="absolute inset-x-5 bottom-6 flex justify-between text-overline text-fg"
            >
              <span>{t.startLabel}</span>
              <span>{t.endLabel}</span>
            </div>
          </div>
          <div ref={copy} className="flex flex-col gap-7">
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
      </div>
      <div ref={lockup} aria-hidden="true" className="invisible absolute opacity-0">
        <div ref={emblem} className="absolute" style={{ inset: '8.42% 35% 43.65% 28.04%' }}>
          <div ref={emblemArt} className="absolute inset-0">
            <Image src="/brand/lockup-emblem.svg" alt="" fill sizes="200px" />
          </div>
          <svg
            ref={flyRing}
            viewBox={`0 0 ${EMBLEM_W} ${EMBLEM_H}`}
            className="invisible absolute inset-0 size-full opacity-0"
            fill="none"
          >
            <circle
              cx={EMBLEM_W / 2}
              cy={CIRCLE_CY}
              r={25.74}
              strokeWidth={3.96}
              className="stroke-brand-gold"
            />
          </svg>
        </div>
        <div ref={wordmark} className="absolute inset-0">
          <span className="absolute" style={{ inset: '72.31% 7.32% 16.58% 7.26%' }}>
            <Image src="/brand/lockup-wordmark.svg" alt="" fill sizes="400px" />
          </span>
          <span className="absolute" style={{ inset: '86.24% 26.32% 7.4% 26.07%' }}>
            <Image src="/brand/lockup-asiafood.svg" alt="" fill sizes="300px" />
          </span>
        </div>
      </div>
    </section>
  )
}
