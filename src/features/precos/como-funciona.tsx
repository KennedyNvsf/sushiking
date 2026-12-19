import Image from 'next/image'

import { stagger } from '@/components/reveal/stagger'
import { DividerList, DividerRow } from '@/components/ui/divider-row'
import { precos } from '@/content/precos'

/**
 * Preços · Como funciona (Figma 118:744 desktop / 118:873 mobile), mirrored: the photo grid on the
 * left, the rules on the right as divider rows (children 5–9 from prices.ts). The photo fades in,
 * the copy slides in from the right with its rows staggered.
 */
const t = precos.comoFunciona

export function ComoFunciona() {
  return (
    <section
      data-reveal
      aria-labelledby="como-funciona-title"
      className="border-t border-border-subtle px-6 pt-14 pb-20 md:px-12 lg:px-20 lg:py-36"
    >
      <div className="mx-auto flex max-w-320 flex-col lg:grid lg:grid-cols-[584fr_600fr] lg:items-center lg:gap-12 wide:gap-24">
        <div className="reveal-fade-in relative aspect-[342/420] w-full md:max-w-150 lg:aspect-[584/697] lg:max-w-none">
          <Image
            src="/images/precos/como-funciona-pratos.jpg"
            alt={t.photoAlt}
            fill
            sizes="(min-width: 1440px) 584px, (min-width: 1024px) 42vw, (min-width: 768px) 600px, 100vw"
            className="object-cover"
          />
        </div>
        <div className="mt-8 flex flex-col lg:mt-0">
          <p className="reveal-right text-overline text-brand-gold-text" style={stagger(0)}>
            {t.overline}
          </p>
          <h2
            id="como-funciona-title"
            className="reveal-right mt-4 font-serif text-mobile-h1 text-fg lg:mt-6 lg:text-h1"
            style={stagger(1)}
          >
            {t.title}
          </h2>
          <p
            className="reveal-right mt-4 max-w-115 text-fg-muted text-body-m lg:mt-6 lg:text-body-l"
            style={stagger(2)}
          >
            {t.lead}
          </p>
          <DividerList className="reveal-list-left mt-6 lg:mt-10" style={stagger(3)}>
            {t.rows.map((row) => (
              <DividerRow key={row.label} label={row.label}>
                {row.value}
              </DividerRow>
            ))}
          </DividerList>
          <p className="reveal-right mt-4 text-caption text-fg-muted lg:mt-5" style={stagger(8)}>
            {t.note}
          </p>
        </div>
      </div>
    </section>
  )
}
