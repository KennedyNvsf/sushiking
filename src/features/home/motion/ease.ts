/** motion-spec §2 easings, as cubic-bezier control points for Motion and plain maths. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const

/** Clamp to 0–1. */
export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/** Progress of `value` through [start, end], clamped to 0–1. */
export const segment = (value: number, start: number, end: number) =>
  clamp01((value - start) / (end - start))

/**
 * Evaluates a CSS cubic-bezier(x1, y1, x2, y2) at progress t, so scroll-scrubbed segments can use
 * the spec's --ease-in-out (§4: "each scroll segment eases with --ease-in-out").
 */
export function cubicBezier([x1, y1, x2, y2]: readonly [number, number, number, number]) {
  const sample = (a: number, b: number, t: number) =>
    3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let lo = 0
    let hi = 1
    let t = x
    for (let i = 0; i < 24; i++) {
      t = (lo + hi) / 2
      if (sample(x1, x2, t) < x) lo = t
      else hi = t
    }
    return sample(y1, y2, t)
  }
}

export const easeInOut = cubicBezier(EASE_IN_OUT)
