import { X } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

/**
 * Shared frame for Input and Textarea · Figma 23:17 / 93:342: label always visible, helper
 * below, error replaces the helper with an icon and text (never colour alone).
 */
type FieldProps = {
  id: string
  label: string
  helper?: string | undefined
  error?: string | undefined
  className?: string | undefined
  children: ReactNode
}

export function fieldDescriptionIds(id: string, helper?: string, error?: string) {
  if (error) return `${id}-error`
  if (helper) return `${id}-helper`
  return undefined
}

export function Field({ id, label, helper, error, className, children }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="text-label text-fg">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-caption text-status-full">
          <X aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2} />
          {error}
        </p>
      ) : (
        helper && (
          <p id={`${id}-helper`} className="text-caption text-fg-muted">
            {helper}
          </p>
        )
      )}
    </div>
  )
}

/** Field box styles shared by Input and Textarea. Focus and error draw a 2 px border without
 * shifting layout: a 1 px border plus a 1 px inset ring. */
export const fieldControlClass = cn(
  'w-full rounded-sm border border-border-strong bg-surface px-4 py-3.5 text-body-m text-fg',
  'placeholder:text-fg-muted',
  'focus:border-focus focus:ring-1 focus:ring-focus focus:ring-inset focus-visible:outline-none',
  'aria-invalid:border-status-full aria-invalid:ring-1 aria-invalid:ring-status-full aria-invalid:ring-inset',
  'disabled:cursor-not-allowed disabled:opacity-40',
)
