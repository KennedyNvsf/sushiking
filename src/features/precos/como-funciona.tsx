import { stagger } from '@/components/reveal/stagger'
import { DividerList, DividerRow } from '@/components/ui/divider-row'
import { precos } from '@/content/precos'

/**
 * Preços · Como funciona (Figma 118:744 desktop / 118:873 mobile), without the photo grid (lead,
 * 19 Dec): the title and lead on the left, the rules on the right as divider rows (children 5–9
 * from prices.ts). Stacked below 1024 px. The copy slides in from the left, the rules from the right.
 */
const t = precos.comoFunciona

export function ComoFunciona() {
  return (
    <section
      data-reveal
      aria-labelledby="como-funciona-title"
      className="border-t border-border-subtle px-6 pt-14 pb-20 md:px-12 md:pt-20 md:pb-24 lg:px-20 lg:py-36"
    >
      <div className="mx-auto flex max-w-320 flex-col gap-8 md:gap-10 lg:grid lg:grid-cols-[560fr_624fr] lg:items-start lg:gap-12 wide:gap-24">
        <div className="flex flex-col lg:sticky lg:top-32">
          <p className="reveal-left text-overline text-brand-gold-text" style={stagger(0)}>
            {t.overline}
          </p>
          <h2
            id="como-funciona-title"
            className="reveal-left mt-4 max-w-150 font-serif text-mobile-h1 text-fg lg:mt-6 lg:text-h1"
            style={stagger(1)}
          >
            {t.title}
          </h2>
          <p
            className="reveal-left mt-4 max-w-115 text-fg-muted text-body-m lg:mt-6 lg:text-body-l"
            style={stagger(2)}
          >
            {t.lead}
          </p>
        </div>
        <div className="flex flex-col">
          <DividerList className="reveal-list-up" style={stagger(2)}>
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
