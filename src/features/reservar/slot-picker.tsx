'use client'

import { motion, useReducedMotion } from 'motion/react'

import { reservar } from '@/content/reservar'
import { cn } from '@/lib/cn'
import { lisbonTime } from '@/lib/time/lisbon'

import type { Slot } from './slots'

/**
 * Arrival slots · Figma 22:61 (Slot) in 97:345 / 97:608. A native radio group: arrow keys move
 * between times, Esgotado can't be chosen (struck through, muted). Status is always dot + word +
 * colour, never colour alone. Slots stagger in 30 ms apart on the first render only (motion-spec
 * §5); live changes crossfade (180 ms).
 */
const t = reservar.hora

const dot: Record<Slot['status'], string> = {
  livre: 'bg-status-available',
  quase_cheio: 'bg-status-limited',
  esgotado: 'bg-status-full',
}
const word: Record<Slot['status'], string> = {
  livre: 'text-status-available',
  quase_cheio: 'text-status-limited',
  esgotado: 'text-status-full',
}

export function SlotPicker({
  slots,
  value,
  onChange,
  name = 'arrival',
  still = false,
  compact = false,
}: {
  slots: Slot[]
  value: string | null
  onChange: (arrivalAt: string) => void
  name?: string
  /** No entrance stagger (the staff app has no motion, CLAUDE.md). */
  still?: boolean
  /** 110 px slots, three to a row (the staff phone panel, Figma 137:677). */
  compact?: boolean
}) {
  const reduced = useReducedMotion() ?? false
  // Motion plays `initial` only when a slot mounts, so the stagger runs on the first render (and
  // for a new list after a service change), never on live updates to slots already shown.
  const stagger = !reduced && !still

  return (
    <div
      role="radiogroup"
      aria-label={t.timeLabel}
      className={cn('grid grid-cols-3 gap-2.5', compact ? 'gap-2' : 'md:flex md:flex-wrap')}
    >
      {slots.map((slot, i) => {
        const selected = slot.arrivalAt === value
        const full = slot.status === 'esgotado'
        return (
          <motion.label
            key={slot.arrivalAt}
            initial={stagger ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1], delay: stagger ? i * 0.03 : 0 }}
            className={cn(
              'relative flex min-h-11 flex-col gap-1.5 rounded-sm border px-4 py-3.5 transition-colors duration-(--dur-fast) ease-out md:w-35',
              'has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
              selected
                ? 'border-inverse bg-inverse text-fg-inverse'
                : 'border-border-subtle bg-surface text-fg',
              full ? 'cursor-not-allowed' : 'cursor-pointer',
              !full && !selected && 'hover:border-fg',
              compact ? 'md:w-auto' : '',
            )}
          >
            <input
              type="radio"
              name={name}
              value={slot.arrivalAt}
              checked={selected}
              disabled={full}
              onChange={() => {
                onChange(slot.arrivalAt)
              }}
              // Invisible but covering the whole box, so the focused element is the slot itself
              // (never a 1 px point hidden under the label's text); the ring is drawn on the box.
              className="absolute inset-0 z-10 m-0 size-full cursor-[inherit] appearance-none opacity-0"
            />
            <span className={cn('tabular-nums text-h4', full && 'text-fg-muted line-through')}>
              {lisbonTime(slot.arrivalAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  'size-1.75 rounded-full transition-colors duration-(--dur-fast)',
                  dot[slot.status],
                )}
              />
              <span
                className={cn(
                  'text-caption whitespace-nowrap transition-colors duration-(--dur-fast)',
                  selected ? 'text-fg-inverse' : word[slot.status],
                )}
              >
                {t.status[slot.status]}
              </span>
            </span>
          </motion.label>
        )
      })}
    </div>
  )
}
