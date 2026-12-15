import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

import { MaskIcon } from './mask-icon'

/**
 * Button · Figma 22:35. Primary (aburi) is the one main action per view; Secondary for
 * alternatives (Ligar, Ver menu); Ghost for tertiary actions. Press scales to .97 (140 ms).
 * Hover #9C4424 and pressed #843A1F follow the decisions log (12 Dec).
 */
export const buttonVariants = cva(
  [
    'relative inline-flex items-center justify-center rounded-sm py-4 text-label whitespace-nowrap',
    'transition duration-(--dur-press) ease-out select-none',
    'enabled:active:scale-97 motion-reduce:enabled:active:scale-100',
    'disabled:cursor-not-allowed disabled:opacity-40',
    'aria-busy:cursor-progress aria-busy:opacity-100',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-primary px-7 text-on-primary enabled:hover:bg-primary-hover enabled:active:bg-primary-pressed',
        secondary: 'border border-border-strong px-7 text-fg enabled:hover:bg-elevated',
        ghost: 'px-1 text-link',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
)

type ButtonBaseProps = VariantProps<typeof buttonVariants> & { className?: string }

type ButtonProps = ButtonBaseProps &
  (
    | (ComponentProps<'button'> & {
        asChild?: false
        /** Shows the spinner, keeps the width and blocks repeat submits. */
        loading?: boolean
      })
    | (ComponentProps<typeof Slot.Root> & {
        /** Render the single child (for example a Next.js Link) with button styles. */
        asChild: true
        loading?: never
      })
  )

export function Button(props: ButtonProps) {
  if (props.asChild) {
    const { asChild, variant, className, ...rest } = props
    return <Slot.Root className={cn(buttonVariants({ variant }), className)} {...rest} />
  }

  const { asChild, loading = false, variant, className, children, disabled, type, ...rest } = props
  return (
    <button
      type={type ?? 'button'}
      disabled={disabled === true || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant }), className)}
      {...rest}
    >
      {loading ? (
        // The spinner sits to the left of the label; shifting the pair by half the spinner
        // and gap (13 px) keeps the button the same width as its idle state.
        <span className="relative inline-flex translate-x-3.25 items-center">
          <MaskIcon
            src="/ui/spinner.svg"
            className="absolute right-full mr-2.5 size-4 animate-spin motion-reduce:animate-none"
          />
          <span className="opacity-60">{children}</span>
        </span>
      ) : (
        children
      )}
    </button>
  )
}
