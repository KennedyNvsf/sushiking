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

import { DividerList, DividerRow } from '@/components/ui/divider-row'
import { cardapio } from '@/content/cardapio'
import { useMedia } from '@/features/home/motion/use-media'

import type { MenuCategory, MenuItem } from '../menu'
import { DishVideo } from './dish-video'

/**
 * Dish view · Figma 113:759 (desktop dialog) / 113:864 (mobile sheet), motion-spec §4d.
 * Desktop: a centred dialog, the video on the left (560 × 680) and the details on the right; the
 * page dims to ink 60 % with an 8 px blur. Open 320 ms spring, close 220 ms. Phones and tablets: a
 * sheet from the bottom, the video on top, a grabber; drag down (or flick) to close.
 * Radix Dialog: focus trap, Esc, the dish name labels the dialog; focus returns to the row.
 * Previous / next dish crossfade inside the open view (150 ms), without reopening.
 */
const t = cardapio.dish
const EASE_OUT = [0.23, 1, 0.32, 1] as const
const EASE_DRAWER = [0.32, 0.72, 0, 1] as const

export type OpenDish = { categoryIndex: number; itemIndex: number; trigger: HTMLButtonElement }

const kindLabel = (item: MenuItem) =>
  item.kind === 'incluido' ? t.includedLong : item.kind === 'extra' ? t.extraLong : t.drinkLong

export function DishDialog({
  categories,
  open,
  onChange,
}: {
  categories: MenuCategory[]
  open: OpenDish | null
  onChange: (next: OpenDish | null) => void
}) {
  const reduced = useReducedMotion() ?? false
  const desktop = useMedia('(min-width: 1024px)')
  const category = open ? categories[open.categoryIndex] : undefined
  const item = open ? category?.items[open.itemIndex] : undefined
  const isOpen = Boolean(open && category && item)

  const close = () => {
    onChange(null)
  }

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(next) => {
        if (!next) close()
      }}
    >
      <AnimatePresence>
        {isOpen && open && category && item && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay forceMount asChild>
              <motion.div
                className="fixed inset-0 z-50 bg-ink-900/60 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: reduced ? 0.15 : 0.24 } }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              />
            </Dialog.Overlay>
            {desktop ? (
              <DesktopDialog
                open={open}
                category={category}
                item={item}
                reduced={reduced}
                onChange={onChange}
              />
            ) : (
              <MobileSheet
                open={open}
                category={category}
                item={item}
                reduced={reduced}
                onChange={onChange}
                onClose={close}
              />
            )}
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}

type ViewProps = {
  open: OpenDish
  category: MenuCategory
  item: MenuItem
  reduced: boolean
  onChange: (next: OpenDish | null) => void
}

const returnFocus = (open: OpenDish) => (event: Event) => {
  event.preventDefault()
  // The row may have re-rendered; fall back to the one at the same place.
  if (open.trigger.isConnected) open.trigger.focus()
}

function DesktopDialog({ open, category, item, reduced, onChange }: ViewProps) {
  return (
    <Dialog.Content
      forceMount
      asChild
      onCloseAutoFocus={returnFocus(open)}
      aria-describedby={undefined}
    >
      <motion.div
        className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-4rem)] w-[min(1080px,calc(100vw-4rem))] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-sm bg-canvas text-fg shadow-dialog"
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
        animate={{
          opacity: 1,
          scale: 1,
          transition: reduced ? { duration: 0.15 } : { type: 'spring', duration: 0.32, bounce: 0 },
        }}
        exit={{
          opacity: 0,
          scale: reduced ? 1 : 0.98,
          transition: { duration: 0.22, ease: EASE_OUT },
        }}
      >
        <DishVideo reduced={reduced} className="h-170 max-h-[calc(100dvh-4rem)] w-140 shrink-0" />
        <div className="relative min-w-0 flex-1 overflow-y-auto p-12">
          <Details open={open} category={category} item={item} onChange={onChange} />
        </div>
        <Dialog.Close
          aria-label={t.close}
          className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full border border-border-subtle bg-canvas text-fg transition-colors duration-(--dur-fast) ease-out hover:border-fg"
        >
          <X aria-hidden="true" className="size-5" />
        </Dialog.Close>
      </motion.div>
    </Dialog.Content>
  )
}

function MobileSheet({
  open,
  category,
  item,
  reduced,
  onChange,
  onClose,
}: ViewProps & { onClose: () => void }) {
  const drag = useDragControls()
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 500) onClose()
  }
  return (
    <Dialog.Content
      forceMount
      asChild
      onCloseAutoFocus={returnFocus(open)}
      aria-describedby={undefined}
    >
      <motion.div
        className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col overflow-hidden rounded-t-sheet bg-canvas text-fg"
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
        <div
          className="relative shrink-0 touch-none"
          onPointerDown={(event) => {
            drag.start(event)
          }}
        >
          <DishVideo reduced={reduced} className="aspect-[369/282] w-full md:aspect-[16/9]" />
          <span
            aria-hidden="true"
            className="absolute top-2 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-paper-0/80"
          />
          <Dialog.Close
            aria-label={t.close}
            className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-paper-0 text-ink-900"
          >
            <X aria-hidden="true" className="size-5" />
          </Dialog.Close>
        </div>
        <div className="overflow-y-auto px-6 pt-8 pb-10 md:px-12">
          <Details open={open} category={category} item={item} onChange={onChange} />
        </div>
      </motion.div>
    </Dialog.Content>
  )
}

function Details({
  open,
  category,
  item,
  onChange,
}: {
  open: OpenDish
  category: MenuCategory
  item: MenuItem
  onChange: (next: OpenDish | null) => void
}) {
  const previous = category.items[open.itemIndex - 1]
  const next = category.items[open.itemIndex + 1]
  const step = (delta: number) => {
    onChange({ ...open, itemIndex: open.itemIndex + delta })
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={item.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.15 } }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        className="flex flex-col"
      >
        <p className="pr-12 text-overline text-brand-gold-text">
          {String(open.categoryIndex + 1).padStart(2, '0')} · {category.name}
        </p>
        <Dialog.Title className="mt-4 font-serif text-mobile-h1 text-fg lg:text-h1">
          {item.name}
        </Dialog.Title>
        <p className="mt-3 text-fg-muted text-body-s">{kindLabel(item)}</p>
        {item.description && <p className="mt-6 text-fg-muted text-body-l">{item.description}</p>}
        <DividerList className="mt-8">
          {t.details.map((row) => (
            <DividerRow key={row.label} label={row.label}>
              {row.value}
            </DividerRow>
          ))}
        </DividerList>
        {(previous ?? next) && (
          <div className="mt-8 flex flex-col items-start gap-4 lg:flex-row lg:flex-wrap lg:gap-x-8 lg:gap-y-4">
            {previous && (
              <button
                type="button"
                onClick={() => {
                  step(-1)
                }}
                className="border-b border-fg pb-1 text-left text-label text-fg transition-opacity duration-(--dur-fast) ease-out hover:opacity-70 lg:whitespace-nowrap"
              >
                {t.previous} · {previous.name}
              </button>
            )}
            {next && (
              <button
                type="button"
                onClick={() => {
                  step(1)
                }}
                className="border-b border-fg pb-1 text-left text-label text-fg transition-opacity duration-(--dur-fast) ease-out hover:opacity-70 lg:whitespace-nowrap"
              >
                {t.next} · {next.name}
              </button>
            )}
          </div>
        )}
        <p className="mt-4 text-caption text-fg-muted">{t.provisional}</p>
      </motion.div>
    </AnimatePresence>
  )
}
