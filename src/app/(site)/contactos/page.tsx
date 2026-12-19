import type { Metadata } from 'next'

import { stagger } from '@/components/reveal/stagger'
import { DividerList, DividerRow } from '@/components/ui/divider-row'
import { contactos } from '@/content/contactos'
import { ContactDetails } from '@/features/contactos/contact-details'
import { ContactForm } from '@/features/contactos/contact-form'

export const metadata: Metadata = {
  title: contactos.meta.title,
  description: contactos.meta.description,
}

const t = contactos.form

/**
 * Contactos · Figma 93:190 (desktop) / 93:352 (mobile). Static: the form posts to a Server Action
 * (sendContactMessage), so nothing here reads the request.
 */
export default function ContactosPage() {
  return (
    <>
      <ContactDetails />
      <section
        data-reveal
        aria-labelledby="contactos-form-title"
        className="border-t border-border-subtle px-6 py-22 md:px-12 lg:px-20 lg:py-36"
      >
        <div className="mx-auto flex max-w-320 flex-col gap-12 lg:grid lg:grid-cols-[600fr_584fr] lg:items-start lg:gap-12 wide:gap-24">
          <div className="flex flex-col">
            <p className="reveal-left text-overline text-brand-gold-text" style={stagger(0)}>
              {t.overline}
            </p>
            <h2
              id="contactos-form-title"
              className="reveal-left mt-4 font-serif text-mobile-h1 text-fg lg:mt-6 lg:text-h1"
              style={stagger(1)}
            >
              {t.title[0]}
              <br />
              {t.title[1]}
            </h2>
            <p
              className="reveal-left mt-4 max-w-115 text-fg-muted text-body-m lg:mt-6 lg:text-body-l"
              style={stagger(2)}
            >
              {t.lead}
            </p>
            <DividerList className="reveal-list-left mt-8 lg:mt-10" style={stagger(3)}>
              {t.include.map((item, index) => (
                <DividerRow key={item} label={String(index + 1).padStart(2, '0')}>
                  {item}
                </DividerRow>
              ))}
            </DividerList>
          </div>
          <div className="reveal-right" style={stagger(2)}>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  )
}
