import { example } from './example'

/**
 * /contactos (ticket #11) · Figma Contactos / Desktop 93:190, Mobile 93:352. Phone, address, hours
 * and Instagram come from restaurant.ts (one source of truth).
 */
export const contactos = {
  meta: {
    title: 'Contactos · Sushi King',
    description:
      'Morada, telefone e horário do Sushi King em Vila Nova de Famalicão. Para grupos de mais de 4 pessoas ou eventos, deixe uma mensagem.',
  },
  intro: {
    overline: 'Contactos',
    title: 'Fale connosco.',
    lead: 'Mesas para hoje reservam-se aqui no site. Para mais de 4 pessoas, outro dia ou um evento, ligue-nos ou deixe uma mensagem.',
    rows: {
      phone: 'Telefone',
      address: 'Morada',
      lunch: 'Almoço',
      dinner: 'Jantar',
      instagram: 'Instagram',
      takeaway: 'Takeaway',
    },
    takeaway: 'Uber Eats · Bolt Food',
    primary: { label: 'Reservar mesa', href: '/reservar' },
    call: 'Ligar',
    directions: 'Obter direções',
    note: example('Dias de fecho a confirmar com o restaurante.'),
    // The map image is not supplied yet (tech-debt #3): the slot shows the address instead.
    mapLabel: 'Mapa',
    mapPending: 'O mapa chega em breve. Até lá, use as direções.',
  },
  form: {
    overline: 'Grupos e eventos',
    title: ['Mais de quatro?', 'Falamos consigo.'],
    lead: 'Aniversários, jantares de empresa ou uma mesa grande noutro dia. Diga-nos quando e quantos, e o restaurante responde por telefone ou email.',
    include: ['Dia e hora', 'Número de pessoas', 'Ocasião, se houver'],
    subject: {
      label: 'Assunto',
      options: [
        { value: 'grupo', label: 'Grupo (+4 pessoas)' },
        { value: 'evento', label: 'Evento' },
        { value: 'outro', label: 'Outro' },
      ],
    },
    name: { label: 'Nome', placeholder: 'Ana Silva' },
    phone: { label: 'Telemóvel', placeholder: '+351 9xx xxx xxx' },
    date: { label: 'Data' },
    people: { label: 'Pessoas', placeholder: '8' },
    email: { label: 'Email (opcional)', placeholder: 'ana@exemplo.pt' },
    message: {
      label: 'Mensagem',
      placeholder: 'Somos 8, é um aniversário. Há mesa por volta das 20:00?',
      helper: 'Até 500 caracteres.',
    },
    consent:
      'Aceito que o Sushi King guarde estes dados para responder a este pedido. São apagados ao fim de 30 dias.',
    // Honeypot: hidden from people, tempting to bots. Never shown, never stored.
    honeypot: 'Deixe este campo vazio',
    submit: 'Enviar mensagem',
    privacy: 'Os seus dados servem só para responder a este pedido.',
    errors: {
      subject: 'Escolha o assunto.',
      name: 'Escreva o seu nome.',
      phone: 'Escreva um telemóvel válido, por exemplo 912 345 678.',
      date: 'Escolha uma data a partir de hoje.',
      people: 'Indique entre 1 e 200 pessoas.',
      email: 'Este email não parece válido.',
      message: 'Escreva a mensagem (até 500 caracteres).',
      consent: 'Para enviarmos a mensagem, precisamos do seu consentimento.',
      rateLimited: 'Já recebemos várias mensagens suas. Tente daqui a uns minutos, ou ligue-nos.',
      failed: 'Não foi possível enviar a mensagem. Tente outra vez, ou ligue-nos.',
      retry: 'Tentar',
    },
    sent: {
      title: 'Mensagem enviada.',
      body: 'Obrigado. O restaurante responde por telefone ou email, normalmente no mesmo dia.',
      again: 'Enviar outra mensagem',
    },
  },
} as const
