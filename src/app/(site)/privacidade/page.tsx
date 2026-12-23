import type { Metadata } from 'next'

import { DividerList, DividerRow } from '@/components/ui/divider-row'
import { TextLink } from '@/components/ui/text-link'
import { privacidade } from '@/content/privacidade'

export const metadata: Metadata = {
  title: privacidade.meta.title,
  description: privacidade.meta.description,
}

const t = privacidade

/**
 * Privacidade (#54). Not drawn in Figma (tech-debt): the Contactos head (overline, Shippori
 * title) and the Divider row (90:11) for each section, as the editorial pages do. Static.
 */
export default function PrivacidadePage() {
  return (
    <article
      aria-labelledby="privacidade-title"
      className="px-6 pt-10 pb-22 md:px-12 lg:px-20 lg:pt-24 lg:pb-36"
    >
      <div className="mx-auto flex max-w-200 flex-col">
        <p className="text-overline text-brand-gold-text">{t.overline}</p>
        <h1
          id="privacidade-title"
          className="mt-4 font-serif text-mobile-h1 text-fg lg:mt-6 lg:text-display-l"
        >
          {t.title}
        </h1>
        <p className="mt-6 text-fg text-body-l">{t.lead}</p>
        <p className="mt-3 text-caption text-fg-muted">{t.updated}</p>

        {t.sections.map((section) => (
          <section key={section.id} aria-labelledby={`privacidade-${section.id}`} className="mt-14">
            <h2
              id={`privacidade-${section.id}`}
              className="font-serif text-mobile-h2 text-fg lg:text-h3"
            >
              {section.title}
            </h2>
            <DividerList className="mt-5">
              {section.rows.map((row) => (
                <DividerRow key={row.label} label={row.label}>
                  {row.value}
                </DividerRow>
              ))}
            </DividerList>
          </section>
        ))}

        <section aria-labelledby="privacidade-reclamacoes" className="mt-14">
          <h2 id="privacidade-reclamacoes" className="font-serif text-mobile-h2 text-fg lg:text-h3">
            {t.complaint.title}
          </h2>
          <div className="mt-5 flex flex-col gap-6 border-t border-border-subtle pt-5 text-fg text-body-l">
            <p className="flex flex-col items-start gap-3">
              {t.complaint.cnpd}
              <TextLink href={t.complaint.cnpdLink.href} outbound target="_blank">
                {t.complaint.cnpdLink.label}
              </TextLink>
            </p>
            <p className="flex flex-col items-start gap-3">
              {t.complaint.livro}
              <TextLink href={t.complaint.livroLink.href} outbound target="_blank">
                {t.complaint.livroLink.label}
              </TextLink>
            </p>
          </div>
        </section>
      </div>
    </article>
  )
}
