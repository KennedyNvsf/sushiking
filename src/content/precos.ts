import { formatPrice } from '@/features/cardapio/menu'

import { prices } from './prices'

/**
 * /precos (ticket #5) · Figma Preços / Desktop 118:718, Mobile 118:851. Prices and hours come from
 * prices.ts and restaurant.ts, never from here (one source of truth).
 */
export const precos = {
  meta: {
    title: 'Preços · Sushi King',
    description:
      'Rodízio de sushi e cozinha chinesa em Vila Nova de Famalicão: almoço 13,90 €, jantar 17,90 €, crianças dos 5 aos 9 anos 8,90 €.',
  },
  intro: {
    overline: 'Preços',
    title: ['Um preço,', 'à vontade.'],
    lead: 'Rodízio de sushi e cozinha chinesa, feito na hora. Paga-se por pessoa e pede-se à mesa, ronda a ronda, sem limite de tempo.',
    lunch: 'Almoço',
    dinner: 'Jantar',
    primary: { label: 'Reservar mesa', href: '/reservar' },
    secondary: { label: 'Ver o cardápio', href: '/cardapio' },
    note: 'Preço por pessoa. Bebidas e pratos extra à parte.',
  },
  video: {
    label: 'Vídeo · sem som',
    alt: 'Pratos do rodízio servidos à mesa: sushi panado, frutas e molhos.',
    pause: 'Pausar o vídeo',
  },
  comoFunciona: {
    overline: 'Como funciona',
    title: 'Tudo à vontade, menos as bebidas.',
    lead: 'O que o cardápio marca como incluído pode pedir as vezes que quiser. Bebidas e pratos extra pagam-se à parte, no fim.',
    photoAlt:
      'Seis pratos do rodízio: massa salteada, gyoza, rolinhos, frango com sésamo, espetadas e massa de arroz.',
    rows: [
      { label: 'Rondas', value: 'Sem limite' },
      { label: 'Tempo à mesa', value: 'Sem limite' },
      { label: 'Como pedir', value: 'Pelo telemóvel, na mesa' },
      { label: 'Bebidas', value: 'À parte' },
      { label: 'Pratos extra', value: 'À parte, assinalados no cardápio' },
      { label: 'Crianças', value: `5 a 9 anos · ${formatPrice(prices.childCents)}` },
    ],
    // Pending with the client (decisions log): closing days, the extras list, under-5s.
    note: 'Dias de fecho e lista de pratos extra a confirmar com o restaurante.',
  },
} as const
