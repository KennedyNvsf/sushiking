/**
 * Staff app strings (#16; Reservas #17, Mensagens #52). Figma 06 Staff app (top bar 137:345).
 * The login screen isn't drawn in Figma (tech-debt): it reuses the site's inputs and button.
 */
export const staff = {
  meta: { title: 'Sushi King · Equipa' },
  login: {
    title: 'Entrar',
    lead: 'Área da equipa do Sushi King.',
    email: 'Email',
    password: 'Palavra-passe',
    submit: 'Entrar',
    invalid: 'Email ou palavra-passe incorretos.',
    failed: 'Não foi possível entrar. Tente outra vez.',
    missing: 'Escreva o email e a palavra-passe.',
  },
  noRole: {
    title: 'Sem acesso',
    body: 'Esta conta não tem acesso à área da equipa. Peça ao gerente para a configurar.',
  },
  nav: {
    label: 'Secções',
    reservas: 'Reservas',
    mensagens: 'Mensagens',
  },
  roles: { gerente: 'Gerente', sala: 'Sala' },
  signOut: 'Sair',
  soon: {
    reservas: 'As reservas de hoje aparecem aqui.',
    mensagens: 'As mensagens de grupos e eventos aparecem aqui.',
  },
} as const
