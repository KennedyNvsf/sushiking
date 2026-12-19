/**
 * The O salão room sequence (motion-spec §4b): 156 WebP frames from herointro.mp4 (2.5 s → 9.0 s,
 * stabilised, 1080 px tall, quality 70; docs/guides/images.md). Frame 1 and the first 12 load first;
 * the rest stream in order while the guest reads the sections above. Decoded with
 * createImageBitmap so drawing on scroll never decodes on the main thread.
 */
export const FRAME_COUNT = 156
export const FRAME_WIDTH = 608
export const FRAME_HEIGHT = 1080
export const frameSrc = (index: number) =>
  `/images/home/salao/frame-${String(index + 1).padStart(3, '0')}.webp`

/**
 * The painted logo's box in the last frame (frame 156), as fractions of the full frame: measured
 * from the gold and crimson pixels on the white wall (crown to "Asia Food"). The vector lockup is
 * fitted to it so the sign "becomes" the clean logo (spec §4b phase D).
 */
export const LOGO_BOX = { left: 0.253, right: 0.745, top: 0.307, bottom: 0.503 } as const

export type FrameStore = {
  /** The nearest decoded frame at or before `index` (scrub only up to what has loaded). */
  get: (index: number) => ImageBitmap | undefined
  /** Resolves when frame 1 and the first 12 are decoded. */
  ready: Promise<void>
  dispose: () => void
}

export function loadFrames(onFrame: () => void): FrameStore {
  const frames: (ImageBitmap | undefined)[] = Array.from({ length: FRAME_COUNT })
  const controller = new AbortController()
  let disposed = false

  const load = async (index: number) => {
    const response = await fetch(frameSrc(index), { signal: controller.signal })
    const bitmap = await createImageBitmap(await response.blob())
    if (disposed) {
      bitmap.close()
      return
    }
    frames[index] = bitmap
    onFrame()
  }

  // Four at a time, in order, so the walk fills in from the entrance.
  const queue = Array.from({ length: FRAME_COUNT }, (_, index) => index)
  const worker = async () => {
    for (let next = queue.shift(); next !== undefined && !disposed; next = queue.shift()) {
      await load(next).catch(() => undefined)
    }
  }
  const first = Promise.all(queue.splice(0, 12).map((index) => load(index).catch(() => undefined)))
  const ready = first.then(() => {
    void Promise.all([worker(), worker(), worker(), worker()])
  })

  return {
    get: (index) => {
      for (let i = Math.min(index, FRAME_COUNT - 1); i >= 0; i--) {
        const frame = frames[i]
        if (frame) return frame
      }
      return undefined
    },
    ready,
    dispose: () => {
      disposed = true
      controller.abort()
      for (const frame of frames) frame?.close()
    },
  }
}
