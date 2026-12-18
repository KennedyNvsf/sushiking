/**
 * Site shell strings (nav, mobile menu, reserve bar, footer). Portuguese only for now; one file per
 * route or shared area so English can follow.
 */
export type ShellLink = {
  label: string
  /** Internal path, external URL, or null when the destination doesn't exist yet. */
  href: string | null
  external?: boolean
}

export const shell = {
  skipLink: 'Saltar para o conteúdo',
  logoLabel: 'Sushi King, página inicial',
  nav: {
    label: 'Principal',
    links: [
      { label: 'Preços', href: '/precos' },
      { label: 'Cardápio', href: '/cardapio' },
      { label: 'Reservar', href: '/reservar' },
      { label: 'Contactos', href: '/contactos' },
    ],
    cta: { label: 'Reservar mesa', href: '/reservar' },
  },
  mobileMenu: {
    open: 'Menu',
    close: 'Fechar',
    title: 'Menu',
  },
  reserveBar: {
    // Live availability ("Mesas livres às 20:00") arrives with the booking backend (#9).
    eyebrow: 'Hoje',
    line: 'Reserve a sua mesa',
    cta: { label: 'Reservar', href: '/reservar' },
  },
  footer: {
    label: 'Rodapé',
    columns: [
      {
        title: 'Visitar',
        links: [
          { label: 'Reservar mesa', href: '/reservar' },
          { label: 'Preços', href: '/precos' },
          { label: 'Cardápio', href: '/cardapio' },
          { label: 'Contactos', href: '/contactos' },
        ],
      },
      {
        title: 'Seguir',
        links: [
          // Handle from Figma (Home · Horário, Contactos).
          {
            label: 'Instagram',
            href: 'https://www.instagram.com/sushikingfamalicao/',
            external: true,
          },
          // Delivery listing URLs not supplied yet (tech-debt).
          { label: 'Uber Eats', href: null },
          { label: 'Bolt Food', href: null },
        ],
      },
      {
        title: 'Legal',
        links: [
          // Privacy page is launch scope (M6).
          { label: 'Privacidade', href: null },
          {
            label: 'Livro de reclamações',
            href: 'https://www.livroreclamacoes.pt/',
            external: true,
          },
        ],
      },
    ],
    credit: '© 2026 Sushi King · Conceito NortBrand',
    newTab: '(abre noutro separador)',
  },
} as const
