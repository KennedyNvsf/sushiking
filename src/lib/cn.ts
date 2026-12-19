import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * Text-style utilities defined with @utility in docs/design/tokens.css. tailwind-merge doesn't
 * know them, and would otherwise treat `text-label` as a colour and drop it next to `text-fg`.
 */
const TEXT_STYLES = [
  'display-hero',
  'mobile-hero',
  'display-xl',
  'display-l',
  'h1',
  'h2',
  'h3',
  'h4',
  'mobile-display',
  'mobile-h1',
  'mobile-h2',
  'body-l',
  'body-m',
  'body-s',
  'label',
  'overline',
  'caption',
  'price-xl',
  'price-l',
  'price-m',
  'price-s',
  'price-lead',
  'mobile-price-lead',
  'kitchen-table',
  'kitchen-item',
]

const twMerge = extendTailwindMerge({
  extend: { theme: { text: TEXT_STYLES } },
})

/** Joins class names and resolves Tailwind conflicts (later classes win). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
