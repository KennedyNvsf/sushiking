import Image from 'next/image'
import type { CSSProperties } from 'react'

import { home } from '@/content/home'

/**
 * O salão · Figma 70:2. Desktop only (decisions log 11 Dec: mobile has no O salão). Static
 * version; the scroll-scrubbed walk with GSAP is #18 (ADR-007).
 */
const t = home.salao
const railFill: CSSProperties = { width: `${(17.6 / 440) * 100}%` }

export function Salao() {
  return (
    <section
      id="home-salao"
      data-section="dark"
      aria-labelledby="home-salao-title"
      className="hidden px-20 py-24 lg:block wide:py-36"
    >
      <div className="mx-auto grid max-w-320 grid-cols-[584fr_600fr] items-center gap-12 wide:gap-24">
        <figure className="relative aspect-[584/697] w-full overflow-hidden">
          <Image
            src="/images/home/salao-entrada.jpg"
            alt={t.photoAlt}
            fill
            sizes="(min-width: 1440px) 584px, 45vw"
            className="object-cover"
          />
          <figcaption className="absolute inset-x-5 bottom-6 flex justify-between text-overline text-fg">
            <span>{t.startLabel}</span>
            <span>{t.endLabel}</span>
          </figcaption>
        </figure>
        <div className="flex flex-col gap-7">
          <p className="text-overline text-brand-gold-text">{t.overline}</p>
          <h2 id="home-salao-title" className="font-serif text-h1 text-fg">
            {t.title[0]}
            <br />
            {t.title[1]}
          </h2>
          <p className="max-w-110 text-fg-muted text-body-l">{t.lead}</p>
          <div aria-hidden="true" className="flex w-full max-w-110 flex-col gap-3.5">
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
      </div>
    </section>
  )
}
