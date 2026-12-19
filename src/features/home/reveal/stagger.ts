import type { CSSProperties } from 'react'

/** Stagger position for the reveal classes in reveal.css (sets --i). */
export const stagger = (index: number): CSSProperties => ({ '--i': index }) as CSSProperties
