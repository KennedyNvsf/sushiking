'use client'

import { Minus, Plus } from 'lucide-react'

import { cn } from '@/lib/cn'

/**
 * Party stepper · Figma 22:86. A spin button: − value + with 56 px touch targets. At the limits the
 * button is disabled (the hint beside it explains bigger groups). Arrow keys, Home and End work on
 * the value, as for any spinbutton.
 */
type PartyStepperProps = {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  /** "4 pessoas" */
  format: (value: number) => string
  label: string
  decreaseLabel: string
  increaseLabel: string
  describedBy?: string
  className?: string
}

export function PartyStepper({
  value,
  min,
  max,
  onChange,
  format,
  label,
  decreaseLabel,
  increaseLabel,
  describedBy,
  className,
}: PartyStepperProps) {
  const set = (next: number) => {
    onChange(Math.min(max, Math.max(min, next)))
  }
  const button =
    'flex size-14 items-center justify-center text-fg transition-colors duration-(--dur-fast) ease-out enabled:hover:bg-elevated enabled:active:scale-97 disabled:cursor-not-allowed disabled:opacity-35'

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-sm border border-border-strong bg-surface',
        className,
      )}
    >
      <button
        type="button"
        aria-label={decreaseLabel}
        disabled={value <= min}
        onClick={() => {
          set(value - 1)
        }}
        className={button}
      >
        <Minus aria-hidden="true" className="size-5" strokeWidth={1.75} />
      </button>
      <div
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={format(value)}
        aria-describedby={describedBy}
        onKeyDown={(event) => {
          const step: Record<string, number> = {
            ArrowUp: 1,
            ArrowRight: 1,
            ArrowDown: -1,
            ArrowLeft: -1,
          }
          if (event.key in step) set(value + (step[event.key] ?? 0))
          else if (event.key === 'Home') set(min)
          else if (event.key === 'End') set(max)
          else return
          event.preventDefault()
        }}
        className="flex h-14 w-35 items-center justify-center text-label text-fg tabular-nums"
      >
        {format(value)}
      </div>
      <button
        type="button"
        aria-label={increaseLabel}
        disabled={value >= max}
        onClick={() => {
          set(value + 1)
        }}
        className={button}
      >
        <Plus aria-hidden="true" className="size-5" strokeWidth={1.75} />
      </button>
    </div>
  )
}
