/**
 * Every page the harness checks. Add a route here in the PR that creates the page
 * (CLAUDE.md, Definition of done: "new pages added to the shared test harness").
 */
export type HarnessRoute = {
  /** Path relative to the base URL. */
  path: string
  /** Human name used in test titles. */
  name: string
}

export const routes = [
  { path: '/', name: 'Home' },
  { path: '/precos', name: 'Preços' },
  { path: '/cardapio', name: 'Cardápio' },
  { path: '/contactos', name: 'Contactos' },
  { path: '/privacidade', name: 'Privacidade' },
  { path: '/reservar', name: 'Reservar' },
  // Reservar with sample slots and Confirmado (#10): every state at any hour. 404 in production.
  { path: '/dev/reservar', name: 'Reservar (amostra)' },
  // Staff login (#16); the signed-in pages need a staff account and are covered by #19.
  { path: '/staff/entrar', name: 'Equipa · Entrar' },
  // Staff Reservas with sample bookings (#17); the signed-in page needs a staff account.
  { path: '/dev/staff-reservas', name: 'Equipa · Reservas (amostra)' },
  // Gerente's Mensagens with sample messages (#52).
  { path: '/dev/staff-mensagens', name: 'Equipa · Mensagens (amostra)' },
  // Component showcase (#2): every base component and state, light and dark band.
  // 404 in production, so run the harness against local builds or previews.
  { path: '/dev/ui', name: 'Componentes base' },
] as const satisfies readonly HarnessRoute[]
