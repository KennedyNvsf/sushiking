/**
 * /reservar strings (tickets #9 and #10). This file holds the booking messages and the manage
 * link page; the booking flow's own copy (Hora, Dados, Confirmado) is added with #10.
 */
export const reservar = {
  errors: {
    slot: 'Escolha um horário de hoje.',
    party: 'Online reservamos até 4 pessoas. Para mais, ligue-nos.',
    name: 'Escreva o seu nome.',
    phone: 'Escreva um telemóvel válido, por exemplo 912 345 678.',
    email: 'Este email não parece válido.',
    notes: 'As notas têm no máximo 300 caracteres.',
    consent: 'Para reservar, precisamos do seu consentimento.',
    full: 'Esse horário acabou de esgotar.',
    fullNoAlternative:
      'Esse horário acabou de esgotar e hoje já não há mesas para esse número de pessoas.',
    rateLimited: 'Já fez várias reservas. Para mais, ligue-nos.',
    failed: 'Não foi possível reservar. Tente outra vez, ou ligue-nos.',
  },
  manage: {
    meta: { title: 'A sua reserva · Sushi King' },
    overline: 'A sua reserva',
    title: (firstName: string) => (firstName ? `Olá, ${firstName}.` : 'A sua reserva.'),
    rows: { code: 'Código', time: 'Hora', party: 'Pessoas', status: 'Estado' },
    status: {
      confirmed: 'Confirmada',
      seated: 'Sentada',
      completed: 'Concluída',
      cancelled: 'Cancelada',
      no_show: 'Não compareceu',
    },
    cancel: 'Cancelar reserva',
    cancelHint: 'A mesa fica livre para outra pessoa. Não é possível desfazer.',
    cancelled: 'Reserva cancelada. Obrigado por avisar.',
    notCancellable: 'Esta reserva já não pode ser cancelada aqui. Se precisar, ligue-nos.',
    notFound: {
      title: 'Não encontrámos esta reserva.',
      body: 'O link pode estar incompleto, ou os dados já foram apagados (guardamos as reservas só 2 dias depois da visita).',
    },
    back: 'Voltar ao início',
  },
} as const
