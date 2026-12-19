'use client'

import { AnimatePresence, motion } from 'motion/react'
import Image from 'next/image'

import { buttonVariants } from '@/components/ui/button'
import { MaskIcon } from '@/components/ui/mask-icon'
import { home } from '@/content/home'
import { formatPrice } from '@/features/cardapio/menu'
import { cn } from '@/lib/cn'

import { QrPattern } from './qr-pattern'

/**
 * Peça na mesa illustration (Figma 58:84): the QR app on a phone, the table tent and the "round
 * sent" toast. `step` (0–3) follows the four steps (motion-spec §3 row 7): 01 the camera on the
 * table's code, 02 the menu, 03 the round sent (toast), 04 the next round. Screens cross with a soft
 * rise and blur (600 ms) and each one has its own motion: the camera scans, dishes cascade in and two
 * are tapped, the send button presses and the toast springs up. Figma draws step 02; the rest reuse it. Decorative: hidden from assistive technology and inert (the steps beside it carry
 * the meaning), so its look-alike buttons are never focusable.
 */
const phone = home.pecaNaMesa.phone

function Tag({ kind }: { kind: (typeof phone.items)[number]['kind'] }) {
  if (kind === 'incluido')
    return <span className="text-fg-muted text-body-s">{phone.included}</span>
  return (
    <span className="flex items-center gap-1.5">
      <span className="rounded-xs border border-brand-gold px-2 py-0.75 text-overline text-brand-gold-text">
        {kind === 'extra' ? phone.extra : phone.drink}
      </span>
      <span className="text-fg text-body-s">
        {kind === 'extra' ? `+ ${formatPrice(0)}` : formatPrice(0)}
      </span>
    </span>
  )
}

type PhoneMockProps = {
  /** 'scene': phone, table tent and toast (desktop, Figma 58:84). 'phone': the phone alone (mobile, 41:679). */
  variant?: 'scene' | 'phone'
  /** 0 = Leia o código, 1 = Escolha a ronda, 2 = Envie, 3 = Repita. */
  step?: number
  className?: string
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const

// Screen changes: a soft rise and a slight blur bridge the two screens (motion-spec §3 row 7,
// lengthened at the lead's request so the loop reads as one continuous motion).
const screenSwap = {
  initial: { opacity: 0, y: 18, scale: 0.985, filter: 'blur(4px)' },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.6, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: -12,
    scale: 0.99,
    filter: 'blur(4px)',
    transition: { duration: 0.35, ease: EASE_OUT },
  },
} as const

const textSwap = {
  initial: { opacity: 0, y: 8, filter: 'blur(2px)' },
  animate: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.45, ease: EASE_OUT },
  },
  exit: { opacity: 0, y: -6, filter: 'blur(2px)', transition: { duration: 0.25, ease: EASE_OUT } },
} as const

function CameraScreen() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-ink-900 px-8 text-center">
      <p className="text-overline text-paper-0">{phone.tentHint}</p>
      <div className="relative flex size-44 items-center justify-center">
        {[
          'top-0 left-0 border-t-2 border-l-2 origin-top-left',
          'top-0 right-0 border-t-2 border-r-2 origin-top-right',
          'bottom-0 left-0 border-b-2 border-l-2 origin-bottom-left',
          'right-0 bottom-0 border-r-2 border-b-2 origin-bottom-right',
        ].map((corner, index) => (
          <motion.span
            key={corner}
            className={cn('absolute size-7 border-brand-gold', corner)}
            initial={{ opacity: 0, scale: 1.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 + index * 0.05, ease: EASE_OUT }}
          />
        ))}
        <motion.span
          className="rounded-xs bg-paper-0 p-3"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
        >
          <QrPattern className="size-23 text-ink-900" />
        </motion.span>
        {/* The camera scanning the code. */}
        <motion.span
          className="absolute inset-x-4 top-4 h-0.5 rounded-full bg-brand-gold"
          animate={{ y: [0, 136, 0] }}
          transition={{ duration: 2.2, ease: 'easeInOut', repeat: Infinity }}
        />
      </div>
      <p className="text-label text-paper-0">{phone.tentTable}</p>
    </div>
  )
}

function MenuScreen({ step }: { step: number }) {
  const next = step >= 3
  // Dishes the guest "taps" while choosing the round (step 02).
  const tapped = step === 1 ? [0, 2] : []
  return (
    <div className="absolute inset-0 flex flex-col bg-canvas">
      <div className="flex flex-col gap-1.5 px-5 pt-11 pb-3">
        <p className="text-overline text-brand-gold-text">{phone.table}</p>
        <p className="font-serif text-mobile-h2 text-fg">{phone.question}</p>
      </div>
      <div className="flex gap-4.5 px-5 pt-1 pb-2.5">
        {phone.tabs.map((tab, index) => (
          <span key={tab} className="flex flex-col gap-1.5">
            <span className={cn('text-label', index === 0 ? 'text-fg' : 'text-fg-muted')}>
              {tab}
            </span>
            {index === 0 && <span className="h-0.5 w-10 bg-fg" />}
          </span>
        ))}
      </div>
      <ul className="flex flex-col px-5">
        {phone.items.map((item, index) => (
          <motion.li
            key={item.name}
            className="flex items-center gap-4 py-4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 + index * 0.08, ease: EASE_OUT }}
          >
            <Image
              src={item.photo}
              alt=""
              width={72}
              height={72}
              className="size-18 rounded-sm object-cover"
              sizes="72px"
            />
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-label text-fg">{item.name}</span>
              <Tag kind={item.kind} />
            </span>
            <span className="relative flex size-11 items-center justify-center rounded-full border border-border-strong text-fg text-h4">
              +
              {tapped.includes(index) && (
                <motion.span
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-fg text-fg-inverse"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: [0.6, 1.08, 1] }}
                  transition={{
                    duration: 0.5,
                    delay: 0.9 + tapped.indexOf(index) * 0.45,
                    ease: EASE_OUT,
                  }}
                >
                  +
                </motion.span>
              )}
            </span>
          </motion.li>
        ))}
      </ul>
      <div className="mt-auto flex items-center gap-3 border-t border-border-subtle bg-surface px-5 pt-3.5 pb-7">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={next ? 'next' : 'current'}
            className="flex min-w-0 flex-1 flex-col gap-0.5"
            {...textSwap}
          >
            <span className="text-caption text-fg-muted">
              {next ? phone.nextRound : phone.round}
            </span>
            <span className="text-label text-fg">{next ? phone.nextBasket : phone.basket}</span>
          </motion.span>
        </AnimatePresence>
        {!next && (
          <motion.span
            key={step === 2 ? 'sending' : 'idle'}
            className={buttonVariants()}
            animate={step === 2 ? { scale: [1, 0.95, 1] } : { scale: 1 }}
            transition={{ duration: 0.35, delay: step === 2 ? 0.2 : 0, ease: EASE_OUT }}
          >
            {phone.send}
          </motion.span>
        )}
      </div>
    </div>
  )
}

function Toast({ className }: { className?: string }) {
  return (
    <motion.div
      className={cn('flex items-center gap-3.5 rounded-md bg-inverse px-5 py-4', className)}
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: 'spring', duration: 0.55, bounce: 0.18, delay: 0.45 },
      }}
      exit={{ opacity: 0, y: 10, transition: { duration: 0.3, ease: EASE_OUT } }}
    >
      <MaskIcon src="/ui/status-ring.svg" className="size-5.5 shrink-0 text-brand-gold" />
      <p className="text-fg-inverse text-body-s">{phone.toast}</p>
    </motion.div>
  )
}

export function PhoneMock({ variant = 'scene', step = 1, className }: PhoneMockProps) {
  const scene = variant === 'scene'
  const screen = step === 0 ? 'camera' : 'menu'
  return (
    <div
      aria-hidden="true"
      inert
      className={cn('relative', scene ? 'h-220 w-160' : 'h-175 w-85', className)}
    >
      {/* Phone */}
      <div
        className={cn(
          'absolute h-175 w-85 overflow-hidden rounded-phone bg-ink-900 shadow-phone',
          scene ? 'top-16 left-55' : 'top-0 left-0',
        )}
      >
        <div className="absolute inset-3 overflow-hidden rounded-phone-screen bg-canvas">
          <AnimatePresence initial={false}>
            <motion.div key={screen} className="absolute inset-0" {...screenSwap}>
              {screen === 'camera' ? <CameraScreen /> : <MenuScreen step={step} />}
            </motion.div>
          </AnimatePresence>
          {!scene && (
            <AnimatePresence>
              {step === 2 && <Toast key="toast" className="absolute inset-x-3 bottom-24" />}
            </AnimatePresence>
          )}
        </div>
      </div>
      {scene && (
        <>
          {/* Table tent */}
          <div className="absolute top-150 left-12 h-42 w-33 rounded-xs border border-border-subtle bg-canvas shadow-tent">
            <QrPattern className="absolute top-4.75 left-4.75 size-23 text-fg" />
            <p className="absolute top-30.75 left-4.75 text-overline text-fg">{phone.tentTable}</p>
            <p className="absolute top-35.25 left-4.75 text-caption text-fg-muted">
              {phone.tentHint}
            </p>
          </div>
          <AnimatePresence>
            {step === 2 && <Toast key="toast" className="absolute top-199 left-46 w-105" />}
          </AnimatePresence>
        </>
      )}
    </div>
  )
}
