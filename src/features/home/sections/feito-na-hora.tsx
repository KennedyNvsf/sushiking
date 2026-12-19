import Image from 'next/image'
import type { CSSProperties } from 'react'

import { home } from '@/content/home'

/**
 * Feito na hora · Figma 35:455 (desktop) / 41:598 (mobile). Static frame of the before/after:
 * the seared photo shows from --split (56 % desktop, 50 % mobile, as drawn). The scroll-scrubbed
 * wipe comes in #18 and will drive the same variable.
 */
const t = home.feitoNaHora
const splitStyle: CSSProperties = { clipPath: 'inset(0 0 0 var(--split))' }
const lineStyle: CSSProperties = { left: 'var(--split)' }
// The rail fill in Figma (250 of 440 px).
const railFill: CSSProperties = { width: `${(250 / 440) * 100}%` }

export function FeitoNaHora() {
  return (
    <section
      data-section="dark"
      aria-labelledby="home-feito-title"
      className="px-6 py-22 md:px-12 lg:px-20 lg:py-24 wide:py-36"
    >
      <div className="mx-auto flex max-w-320 flex-col gap-6 lg:grid lg:grid-cols-[600fr_584fr] lg:items-center lg:gap-12 wide:gap-24">
        <div className="flex flex-col gap-6 lg:gap-7">
          <p className="text-overline text-brand-gold-text">{t.overline}</p>
          <h2 id="home-feito-title" className="font-serif text-mobile-h2 text-fg lg:text-h1">
            {t.title[0]}
            <br />
            {t.title[1]}
          </h2>
          <p className="max-w-110 text-fg-muted text-body-m lg:text-body-l">
            <span className="lg:hidden">{t.leadMobile}</span>
            <span className="hidden lg:inline">{t.leadDesktop}</span>
          </p>
          <div aria-hidden="true" className="hidden w-full max-w-110 flex-col gap-3.5 lg:flex">
            <div className="relative h-0.5 bg-border-subtle">
              <div className="absolute inset-y-0 left-0 bg-brand-gold" style={railFill} />
            </div>
            <div className="flex justify-between text-caption text-fg-muted">
              {t.stages.map((stage) => (
                <span key={stage}>{stage}</span>
              ))}
            </div>
          </div>
        </div>
        <figure className="relative aspect-[584/697] w-full overflow-hidden [--split:50%] md:max-w-150 lg:max-w-none lg:[--split:56%]">
          <Image
            src="/images/home/feito-na-hora-cru.jpg"
            alt={t.rawAlt}
            fill
            sizes="(min-width: 1440px) 584px, (min-width: 1024px) 45vw, (min-width: 768px) 600px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0" style={splitStyle}>
            <Image
              src="/images/home/feito-na-hora-braseado.jpg"
              alt={t.searedAlt}
              fill
              sizes="(min-width: 1440px) 584px, (min-width: 1024px) 45vw, (min-width: 768px) 600px, 100vw"
              className="object-cover"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-y-0 w-0.5 bg-brand-gold"
            style={lineStyle}
          />
          <figcaption className="absolute inset-x-4 bottom-6 flex justify-between text-overline text-fg lg:inset-x-5">
            <span>{t.rawLabel}</span>
            <span>{t.searedLabel}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
