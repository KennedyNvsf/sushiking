import { example } from './example'
import { restaurant } from './restaurant'

/**
 * Privacidade (#54): a NortBrand draft for Sushi King to approve (tech-debt). Every fact matches
 * the code: what the forms store, ADR-008 retention (bookings anonymised 2 days after the visit,
 * messages deleted after 30 days, rate-limit codes after a day), no SMS, email, analytics or
 * tracking cookies. What only the client can confirm is wrapped in example().
 */
const address = `${restaurant.address.street}, ${restaurant.address.postcode} ${restaurant.address.city}`

export const privacidade = {
  meta: {
    title: 'Privacidade · Sushi King',
    description:
      'Que dados o Sushi King guarda quando reserva uma mesa ou nos escreve, para quê, durante quanto tempo e como os pode pedir ou apagar.',
  },
  overline: 'Privacidade',
  title: 'Os seus dados, explicados.',
  lead: 'Guardamos só o que precisamos para gerir a sua reserva ou responder à sua mensagem, e apagamos tudo pouco depois.',
  updated: 'Última atualização: 23 de dezembro de 2026',
  sections: [
    {
      id: 'responsavel',
      title: 'Quem é responsável',
      rows: [
        { label: 'Restaurante', value: `Sushi King, ${address}` },
        {
          label: 'Empresa',
          value: example('Denominação social e NIF a confirmar pelo restaurante'),
        },
        {
          label: 'Contacto',
          value: `Telefone ${restaurant.phone.display}, ou o formulário em Contactos`,
        },
      ],
    },
    {
      id: 'reservas',
      title: 'Quando reserva uma mesa',
      rows: [
        {
          label: 'Que dados',
          value: 'Nome, telemóvel, email (opcional), notas (opcional), número de pessoas e hora.',
        },
        {
          label: 'Para quê',
          value: 'Guardar a sua mesa, reconhecê-lo quando chega e contactá-lo se for preciso.',
        },
        { label: 'Fundamento', value: 'O seu consentimento, dado ao confirmar a reserva.' },
        {
          label: 'Quanto tempo',
          value:
            'Nome, telemóvel, email e notas são apagados 2 dias depois da data da reserva. Fica só um registo sem dados pessoais (código, hora, número de pessoas e se veio), para a gestão da sala.',
        },
        { label: 'Quem vê', value: 'A equipa do restaurante, na área reservada.' },
      ],
    },
    {
      id: 'mensagens',
      title: 'Quando nos escreve',
      rows: [
        {
          label: 'Que dados',
          value:
            'Assunto, nome, telemóvel, data, número de pessoas, email (opcional) e a mensagem.',
        },
        { label: 'Para quê', value: 'Responder ao seu pedido, por telefone ou email.' },
        { label: 'Fundamento', value: 'O seu consentimento, dado ao enviar a mensagem.' },
        { label: 'Quanto tempo', value: 'A mensagem é apagada 30 dias depois de chegar.' },
        { label: 'Quem vê', value: 'O gerente do restaurante.' },
      ],
    },
    {
      id: 'abusos',
      title: 'Proteção contra abusos',
      rows: [
        {
          label: 'Como',
          value:
            'Para travar pedidos repetidos, o endereço IP e o telemóvel são convertidos num código que não se pode reverter. O código é apagado ao fim de um dia.',
        },
      ],
    },
    {
      id: 'nao-fazemos',
      title: 'O que não fazemos',
      rows: [
        {
          label: 'Mensagens',
          value:
            'Não enviamos SMS nem emails, nem publicidade. A confirmação da reserva aparece no ecrã.',
        },
        {
          label: 'Cookies',
          value:
            'O site público não usa cookies nem ferramentas de estatística ou publicidade. Só a área da equipa usa um cookie, para manter a sessão.',
        },
        { label: 'Partilha', value: 'Não vendemos nem cedemos os seus dados a ninguém.' },
      ],
    },
    {
      id: 'prestadores',
      title: 'Quem nos ajuda',
      rows: [
        { label: 'Alojamento', value: 'Vercel, que serve o site.' },
        {
          label: 'Base de dados',
          value: `Supabase, onde ficam as reservas e as mensagens, ${example('em servidores na União Europeia')}.`,
        },
        {
          label: 'Erros',
          value: 'Sentry, que regista falhas técnicas do site, sem dados pessoais.',
        },
      ],
    },
    {
      id: 'direitos',
      title: 'Os seus direitos',
      rows: [
        {
          label: 'O que pode pedir',
          value:
            'Ver, corrigir ou apagar os seus dados, opor-se ao tratamento ou retirar o consentimento. Uma reserva pode ser cancelada a qualquer momento pelo link que recebe no ecrã.',
        },
        { label: 'Como', value: 'Fale connosco por telefone ou pelo formulário em Contactos.' },
      ],
    },
  ],
  complaint: {
    title: 'Reclamações',
    cnpd: 'Se achar que os seus dados não foram bem tratados, pode reclamar junto da Comissão Nacional de Proteção de Dados.',
    cnpdLink: { label: 'cnpd.pt', href: 'https://www.cnpd.pt/' },
    livro:
      'Para qualquer outra reclamação sobre o restaurante, use o Livro de Reclamações eletrónico.',
    livroLink: { label: 'livroreclamacoes.pt', href: 'https://www.livroreclamacoes.pt/' },
  },
  /** Shown under the consent boxes on the booking and contact forms. */
  formLink: 'Como tratamos os seus dados',
  newTab: '(abre noutro separador)',
} as const
