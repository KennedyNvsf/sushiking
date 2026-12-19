import Image from 'next/image'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { DividerList, DividerRow } from '@/components/ui/divider-row'
import { home } from '@/content/home'

import { RevealRing } from '../reveal/reveal-ring'
import { RiseText } from '../reveal/rise-text'

/**
 * Reservar · Figma 37:418 (desktop) / 24:203 (mobile). Figma shows the live picker here; until the
 * booking flow exists (#10) the panel states the booking rules and links to /reservar, rather than
 * a picker that does nothing. #10 puts the real picker in this panel.
 * Reveal (motion-spec §3 row 6): the ring draws, the heading rises word by word, the panel fades up.
 * On desktop the spec enters this section from the O salão handoff (#18); until then it uses the same
 * standard reveal at every width.
 */
const t = home.reservar

export function Reservar() {
  return (
    <section
      id="home-reservar"
      data-reveal
      aria-labelledby="home-reservar-title"
      className="px-6 py-22 md:px-12 lg:px-20 lg:py-24 wide:py-40"
    >
      <div className="mx-auto flex max-w-320 flex-col gap-7 lg:grid lg:grid-cols-[440fr_744fr] lg:items-start lg:gap-12 wide:gap-24">
        <div className="flex flex-col gap-3.5 lg:gap-5">
          <RevealRing id="home-reservar-ring" className="size-6 text-brand-gold lg:size-7" />
          <p className="text-overline text-brand-gold-text">{t.overline}</p>
          <h2 id="home-reservar-title" className="font-serif text-mobile-h1 text-fg lg:text-h1">
            <RiseText lines={[t.title]} />
          </h2>
          <p className="max-w-110 text-fg-muted text-body-m lg:text-body-l">{t.lead}</p>
          <Image
            src="/brand/emblem.svg"
            alt=""
            width={440}
            height={300}
            className="mt-5 hidden h-auto w-full max-w-110 lg:block"
          />
        </div>
        <div className="reveal-fade flex flex-col gap-7 rounded-md border border-border-subtle bg-surface p-6 md:max-w-150 lg:max-w-none lg:p-12">
          <DividerList className="reveal-stagger">
            {t.steps.map((step) => (
              <DividerRow key={step.label} label={step.label}>
                {step.value}
              </DividerRow>
            ))}
          </DividerList>
          <div className="reveal-stagger self-start">
            <Button asChild>
              <Link href={t.cta.href}>{t.cta.label}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
