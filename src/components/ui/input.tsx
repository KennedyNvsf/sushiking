import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

import { Field, fieldControlClass, fieldDescriptionIds } from './field'

/** Input · Figma 23:17. Pass `error` to show the error state; it sets aria-invalid. */
type InputProps = Omit<ComponentProps<'input'>, 'id'> & {
  id: string
  label: string
  helper?: string
  error?: string
  fieldClassName?: string
}

export function Input({
  id,
  label,
  helper,
  error,
  fieldClassName,
  className,
  ...rest
}: InputProps) {
  return (
    <Field id={id} label={label} helper={helper} error={error} className={fieldClassName}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={fieldDescriptionIds(id, helper, error)}
        className={cn(fieldControlClass, className)}
        {...rest}
      />
    </Field>
  )
}
