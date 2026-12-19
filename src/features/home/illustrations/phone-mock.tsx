import Image from 'next/image'

import { buttonVariants } from '@/components/ui/button'
import { MaskIcon } from '@/components/ui/mask-icon'
import { home } from '@/content/home'
import { formatPrice } from '@/features/cardapio/menu'
import { cn } from '@/lib/cn'

import { QrPattern } from './qr-pattern'

/**
 * Peça na mesa illustration (Figma 58:84): the QR app on a phone, the table tent and the "round
 * sent" toast. Decorative: hidden from assistive technology and inert (the steps beside it carry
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
  className?: string
}

export function PhoneMock({ variant = 'scene', className }: PhoneMockProps) {
  const scene = variant === 'scene'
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
        <div className="absolute inset-3 flex flex-col overflow-hidden rounded-phone-screen bg-canvas">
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
            {phone.items.map((item) => (
              <li key={item.name} className="flex items-center gap-4 py-4">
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
                <span className="flex size-11 items-center justify-center rounded-full border border-border-strong text-fg text-h4">
                  +
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-center gap-3 border-t border-border-subtle bg-surface px-5 pt-3.5 pb-7">
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-caption text-fg-muted">{phone.round}</span>
              <span className="text-label text-fg">{phone.basket}</span>
            </span>
            <span className={buttonVariants()}>{phone.send}</span>
          </div>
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
          {/* Toast */}
          <div className="absolute top-199 left-46 flex w-105 items-center gap-3.5 rounded-md bg-inverse px-5 py-4">
            <MaskIcon src="/ui/status-ring.svg" className="size-5.5 text-brand-gold" />
            <p className="text-fg-inverse text-body-s">{phone.toast}</p>
          </div>
        </>
      )}
    </div>
  )
}
