'use client'

import { motion, type MotionValue, useTransform } from 'motion/react'

import { easeInOut, segment } from '../motion/ease'
import { CoverPage, DishPage, PAGES, PhotoPage } from './pages'

/**
 * The menu booklet, scrubbed by scroll (motion-spec §4, storyboard 40:489). The pinned track is cut
 * into 16 equal slots: the cover opens, then each category rests for one slot and turns in the next.
 * Leaf k turns around the spine (rotateY 0 → −180°, origin left, perspective 1600px, backface
 * hidden); its back is the next category's photo, which becomes the left page. Real HTML text,
 * transform and opacity only.
 */
export const SLOTS = PAGES.length * 2
/** Leaf 0 is the cover; leaf k (1–7) carries page k−1 on its front. */
const LEAVES = PAGES.length

/** Progress (0–1) at the middle of page `index`'s resting slot: where the index jumps to. */
export const restProgress = (index: number) => (index * 2 + 1.5) / SLOTS

/** The page being read at progress `value` (the cover counts as page 01). */
export const activePageAt = (value: number) =>
  Math.min(PAGES.length - 1, Math.max(0, Math.floor((value * SLOTS - 1) / 2)))

function Leaf({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const start = (index * 2) / SLOTS
  const end = (index * 2 + 1) / SLOTS
  const turn = useTransform(progress, (value) => easeInOut(segment(value, start, end)))
  const rotateY = useTransform(turn, (value) => value * -180)
  // Unturned leaves stack cover-first; the turning leaf is on top; turned leaves stack latest-first.
  const zIndex = useTransform(turn, (value) =>
    value <= 0 ? 50 - index : value >= 1 ? 10 + index : 100,
  )
  const frontShade = useTransform(turn, (value) => value * 0.35)
  const backShade = useTransform(turn, (value) => (1 - value) * 0.35)
  const front = PAGES[index - 1]
  const next = PAGES[index]

  return (
    <motion.div
      className="absolute top-5 left-98 h-145 w-98 origin-left transform-3d"
      style={{ rotateY, zIndex }}
    >
      <div className="absolute inset-0 overflow-hidden rounded-xs shadow-booklet backface-hidden">
        {front ? <DishPage page={front} index={index - 1} /> : <CoverPage />}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 bg-black"
          style={{ opacity: frontShade }}
        />
      </div>
      {next && (
        <div className="absolute inset-0 rotate-y-180 overflow-hidden rounded-xs shadow-booklet backface-hidden">
          <PhotoPage page={next} eager={index <= 1} />
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-black"
            style={{ opacity: backShade }}
          />
        </div>
      )}
    </motion.div>
  )
}

export function Booklet({ progress }: { progress: MotionValue<number> }) {
  const last = PAGES[LEAVES - 1]
  return (
    <div className="relative h-155 w-196 perspective-[1600px]">
      {/* Page edges under the right page (Figma 36:451–453). */}
      {['top-6.5 left-101', 'top-6 left-100', 'top-5.5 left-99'].map((position) => (
        <div
          key={position}
          aria-hidden="true"
          className={`absolute h-145 w-98 rounded-xs border border-border-subtle bg-surface ${position}`}
        />
      ))}
      {/* The last page lies under every leaf. */}
      <div className="absolute top-5 left-98 z-0 h-145 w-98 overflow-hidden rounded-xs shadow-booklet">
        {last && <DishPage page={last} index={LEAVES - 1} />}
      </div>
      {PAGES.map((page, index) => (
        <Leaf key={page.slug} index={index} progress={progress} />
      ))}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-5 left-1/2 z-[200] h-145 w-7 -translate-x-1/2 bg-linear-to-r from-transparent via-black/15 to-transparent"
      />
    </div>
  )
}
