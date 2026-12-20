import { example } from './example'
import { restaurant } from './restaurant'

/**
 * /reservar strings (tickets #9 and #10) · Figma 97:299 (Hora), 97:380 (Dados), 97:483
 * (Confirmado), mobile 97:608, sheet 27:230, confirmed 27:261. No SMS or email (brief §10):
 * wherever the design says "por SMS", the confirmation is on screen with the booking code.
 */
const phone = restaurant.phone.display

export const reservar = {
  meta: {
    title: 'Reservar mesa · Sushi King',
    description:
      'Reserve mesa para hoje no Sushi King em Vila Nova de Famalicão, com disponibilidade em tempo real. Até 4 pessoas online.',
  },
  hora: {
    step: 'Reservar · 1 de 2',
    title: 'Reserve a sua mesa.',
    lead: 'Disponibilidade em tempo real para hoje. Escolha o serviço, quantas pessoas e a hora.',
    leadMobile: 'Mesas para hoje, em tempo real. Confirmação imediata no ecrã.',
    today: (date: string) => `Hoje, ${date}`,
    serviceLabel: 'Serviço',
    services: { almoco: 'Almoço', jantar: 'Jantar' },
    ended: 'Terminou',
    partyLabel: 'Pessoas',
    party: (n: number) => (n === 1 ? '1 pessoa' : `${n} pessoas`),
    fewer: 'Menos uma pessoa',
    more: 'Mais uma pessoa',
    partyHint: example(`Mais de 4 pessoas ou outro dia? Ligue ${phone}.`),
    timeLabel: 'Hora',
    status: { livre: 'Livre', quase_cheio: 'Quase cheio', esgotado: 'Esgotado' },
    noSlots: 'Hoje já não há horários para reservar online.',
    noSlotsHint: example(`Ligue-nos: ${phone}.`),
    stale: 'Sem ligação em tempo real: os horários podem estar desatualizados.',
    filled: 'A hora que escolheu acabou de esgotar.',
    tryInstead: 'Experimente:',
    summary: (time: string, party: string) => `Hoje · ${time} · ${party}`,
    continue: 'Continuar',
    pick: 'Escolha uma hora para continuar.',
    rows: [
      { label: 'Só hoje', value: example(`Outros dias por telefone: ${phone}`) },
      { label: 'Até 4 pessoas', value: 'Grupos maiores: ligue ou escreva-nos' },
      { label: '15 minutos', value: 'A mesa fica guardada após a hora marcada' },
      { label: 'Confirmação', value: 'No ecrã, com o código da reserva' },
    ],
  },
  dados: {
    step: 'Reservar · 2 de 2',
    title: 'Quase lá.',
    titleMobile: 'Os seus dados',
    lead: 'Só precisamos de um nome e de um telemóvel, caso o restaurante precise de falar consigo.',
    stepOf: '2 de 2',
    change: 'Alterar',
    back: 'Voltar à hora',
    name: { label: 'Nome', placeholder: 'Como devemos chamá-lo?' },
    phone: {
      label: 'Telemóvel',
      placeholder: '+351 912 345 678',
      helper: 'Só para o restaurante, se precisar.',
    },
    email: { label: 'Email (opcional)', placeholder: 'nome@email.pt' },
    notes: {
      label: 'Notas (opcional)',
      placeholder: 'Alergias, cadeira de bebé, uma ocasião especial…',
      helper: 'O restaurante lê antes de chegar.',
    },
    consent:
      'Aceito que o Sushi King use estes dados só para gerir esta reserva. São apagados 2 dias depois da visita.',
    submit: 'Confirmar reserva',
    close: 'Fechar',
  },
  confirmado: {
    overline: 'Reserva confirmada',
    title: 'Mesa reservada.',
    lead: (firstName: string) =>
      `Até logo, ${firstName}. Mostre o código à chegada, se o restaurante pedir.`,
    rows: {
      code: 'Código',
      day: 'Dia',
      time: 'Hora',
      party: 'Pessoas',
      name: 'Nome',
      address: 'Morada',
    },
    calendar: 'Adicionar ao calendário',
    calendarTitle: 'Mesa no Sushi King',
    directions: 'Obter direções',
    hold: 'A mesa fica guardada até 15 minutos depois da hora marcada. Se não puder vir, cancele para libertar a mesa.',
    manage: 'Gerir ou cancelar reserva',
    manageHint: 'Guarde este link: é a única forma de gerir a reserva online.',
    another: 'Fazer outra reserva',
  },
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
