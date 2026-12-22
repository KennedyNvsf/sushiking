'use client'

import { motion } from 'motion/react'
import { ToggleGroup } from 'radix-ui'
import { useId } from 'react'

import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'

/**
 * Segmented control · Figma "Service toggle" 30:24 (Radix ToggleGroup). Exactly one segment is
 * always selected; a disabled segment (lunch has ended: "Terminou") can't be chosen. The selected
 * block slides with the `snappy` spring (motion-spec §5); reduced motion makes it jump.
 */
export type SegmentedOption<Value extends string> = {
  value: Value
  label: string
  /** Second line, for example the service hours. */
  description?: string
  disabled?: boolean
}

type SegmentedProps<Value extends string> = {
  /** Accessible name of the group, for example "Serviço". */
  label: string
  options: readonly SegmentedOption<Value>[]
  value: Value
  onValueChange: (value: Value) => void
  className?: string
  /** No moving indicator (the staff app has no motion, CLAUDE.md). */
  still?: boolean
}

export function Segmented<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
  still = false,
}: SegmentedProps<Value>) {
  const indicatorId = useId()

  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        // Radix allows deselecting the active item; a service must always be chosen.
        const option = options.find((candidate) => candidate.value === next)
        if (option && !option.disabled) onValueChange(option.value)
      }}
      className={cn('flex gap-1 rounded-sm border border-border-subtle bg-surface p-1', className)}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <ToggleGroup.Item
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className={cn(
              'relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xs py-2.5',
              'disabled:cursor-not-allowed disabled:opacity-45',
              selected ? 'text-fg-inverse' : 'text-fg',
            )}
          >
            {selected && still && (
              <span className="absolute inset-0 rounded-xs bg-inverse" aria-hidden="true" />
            )}
            {selected && !still && (
              <motion.span
                layoutId={indicatorId}
                transition={spring.snappy}
                className="absolute inset-0 rounded-xs bg-inverse"
                aria-hidden="true"
              />
            )}
            <span className="relative text-label">{option.label}</span>
            {option.description && (
              <span className={cn('relative text-caption', !selected && 'text-fg-muted')}>
                {option.description}
              </span>
            )}
          </ToggleGroup.Item>
        )
      })}
    </ToggleGroup.Root>
  )
}
