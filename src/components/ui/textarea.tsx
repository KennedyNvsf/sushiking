import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

import { Field, fieldControlClass, fieldDescriptionIds } from './field'

/** Textarea · Figma 93:342. Same states as Input; 140 px tall by default, grows with content. */
type TextareaProps = Omit<ComponentProps<'textarea'>, 'id'> & {
  id: string
  label: string
  helper?: string
  error?: string
  fieldClassName?: string
}

export function Textarea({
  id,
  label,
  helper,
  error,
  fieldClassName,
  className,
  ...rest
}: TextareaProps) {
  return (
    <Field id={id} label={label} helper={helper} error={error} className={fieldClassName}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={fieldDescriptionIds(id, helper, error)}
        className={cn(fieldControlClass, 'field-sizing-content min-h-35 resize-y', className)}
        {...rest}
      />
    </Field>
  )
}
