/** Figma breakpoints (CLAUDE.md, Platforms). Heights are typical devices for each width. */
export type HarnessViewport = {
  name: string
  width: number
  height: number
  /** Touch devices: phone and tablet widths. */
  hasTouch: boolean
}

export const viewports = [
  { name: 'mobile 390', width: 390, height: 844, hasTouch: true },
  { name: 'tablet 768', width: 768, height: 1024, hasTouch: true },
  { name: 'laptop 1024', width: 1024, height: 768, hasTouch: false },
  { name: 'desktop 1440', width: 1440, height: 900, hasTouch: false },
] as const satisfies readonly HarnessViewport[]
