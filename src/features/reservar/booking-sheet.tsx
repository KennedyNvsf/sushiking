'use client'

import { X } from 'lucide-react'
import {
  AnimatePresence,
  motion,
  type PanInfo,
  useDragControls,
  useReducedMotion,
} from 'motion/react'
import { Dialog } from 'radix-ui'
import type { ReactNode } from 'react'

import { reservar } from '@/content/reservar'

/**
 * Mobile bottom sheet for Dados and Confirmado (Figma 27:230, 27:261; motion-spec §5): enter
 * 400 ms / exit 280 ms on the drawer curve; drag the grabber down (or flick, velocity > 0.11
 * px/ms) to close; dragging up is damped. Radix Dialog: focus trap, Esc, a title.
 */
const EASE_DRAWER = [0.32, 0.72, 0, 1] as const

export function BookingSheet({
  open,
  onClose,
  title,
  header,
  children,
}: {
  open: boolean
  onClose: () => void
  /** Accessible name (visually provided by the content, or hidden). */
  title: string
  header?: ReactNode
  children: ReactNode
}) {
  const reduced = useReducedMotion() ?? false
  const drag = useDragControls()
  const onDragEnd = (_: unknown, info: PanInfo) => {
    // velocity is px/s in Motion: 0.11 px/ms = 110 px/s.
    if (info.offset.y > 120 || info.velocity.y > 110) onClose()
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay forceMount asChild>
              <motion.div
                className="fixed inset-0 z-50 bg-ink-900/60"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.28 } }}
              />
            </Dialog.Overlay>
            <Dialog.Content forceMount asChild aria-describedby={undefined}>
              <motion.div
                className="fixed inset-x-0 bottom-0 z-50 flex max-h-[94dvh] flex-col overflow-hidden rounded-t-sheet bg-surface text-fg"
                initial={reduced ? { opacity: 0 } : { y: '100%' }}
                animate={{
                  y: 0,
                  opacity: 1,
                  transition: reduced ? { duration: 0.15 } : { duration: 0.4, ease: EASE_DRAWER },
                }}
                exit={
                  reduced
                    ? { opacity: 0, transition: { duration: 0.15 } }
                    : { y: '100%', transition: { duration: 0.28, ease: EASE_DRAWER } }
                }
                drag={reduced ? false : 'y'}
                dragControls={drag}
                dragListener={false}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0.05, bottom: 0.6 }}
                onDragEnd={onDragEnd}
              >
                <Dialog.Title className="sr-only">{title}</Dialog.Title>
                <div
                  className="flex shrink-0 touch-none flex-col px-6 pt-3"
                  onPointerDown={(event) => {
                    drag.start(event)
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="mx-auto h-1 w-10 rounded-full bg-border-strong"
                  />
                  <div className="mt-4 flex min-h-11 items-center justify-between">
                    {header}
                    <Dialog.Close
                      aria-label={reservar.dados.close}
                      className="-mr-2 ml-auto flex size-11 items-center justify-center text-fg"
                    >
                      <X aria-hidden="true" className="size-5" />
                    </Dialog.Close>
                  </div>
                </div>
                <div className="overflow-y-auto px-6 pt-2 pb-10">{children}</div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
