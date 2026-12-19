import { home } from '@/content/home'
import { cn } from '@/lib/cn'

import { PhoneMock } from '../illustrations/phone-mock'

/**
 * Peça na mesa · Figma 37:443 (desktop) / 41:666 (mobile). Static: step 02 active as drawn. The
 * pinned, scroll-advanced steps are motion-spec §3 row 7 (#18). On phones the illustration shows at
 * 82 % (Figma 41:679).
 */
const t = home.pecaNaMesa

export function PecaNaMesa() {
  return (
    <section
      aria-labelledby="home-peca-title"
      className="px-6 py-22 md:px-12 lg:px-20 lg:py-24 wide:py-25"
    >
      <div className="mx-auto flex max-w-320 flex-col-reverse gap-6 lg:grid lg:grid-cols-[640fr_560fr] lg:items-center lg:gap-12 wide:gap-24">
        <div className="flex justify-center">
          <div className="h-143.5 lg:h-auto wide:hidden">
            <PhoneMock variant="phone" className="origin-top scale-82 lg:scale-100" />
          </div>
          <PhoneMock className="hidden wide:block" />
        </div>
        <div className="flex flex-col gap-6">
          <p className="text-overline text-brand-gold-text">{t.overline}</p>
          <h2 id="home-peca-title" className="font-serif text-mobile-h1 text-fg lg:text-h1">
            {t.title[0]}
            <br />
            {t.title[1]}
          </h2>
          <p className="max-w-115 text-fg-muted text-body-m lg:text-body-l">{t.lead}</p>
          <ol className="mt-2 border-b border-border-subtle lg:mt-8">
            {t.steps.map((step) => {
              const active = step.number === t.activeStep
              return (
                <li
                  key={step.number}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'flex items-baseline gap-4 border-t border-border-subtle py-4 lg:py-5',
                    active ? 'text-fg' : 'text-fg-muted',
                  )}
                >
                  <span
                    className={cn('w-7 shrink-0 text-caption', active && 'text-brand-gold-text')}
                  >
                    {step.number}
                  </span>
                  <span className="text-h4">{step.title}</span>
                  <span className={cn('text-overline', active && 'text-brand-gold-text')}>
                    {step.tag}
                  </span>
                </li>
              )
            })}
          </ol>
          <p className="max-w-115 text-fg-muted text-body-s">{t.note}</p>
        </div>
      </div>
    </section>
  )
}
