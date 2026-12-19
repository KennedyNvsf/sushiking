import { example } from './example'
import { home } from './home'

/**
 * /cardapio (ticket #7) · Figma Cardápio / Desktop 103:480, Mobile 103:850, states 112:981, dish
 * view 113:759 / 113:864. Dishes and prices come from the menu data (getMenu), never from here.
 */
export const cardapio = {
  meta: {
    title: 'Cardápio · Sushi King',
    description:
      'O cardápio do rodízio Sushi King em Vila Nova de Famalicão: entradas, sushi e sashimi, temaki, especiais, cozinha chinesa, grelhados, sobremesas e bebidas.',
  },
  intro: {
    overline: 'O cardápio',
    title: 'Conheça o nosso cardápio.',
    leadDesktop:
      'Quase tudo está incluído no rodízio. Os pratos com € pagam-se à parte. Escolha uma categoria.',
    leadMobile: 'Quase tudo está incluído no rodízio. Os pratos com € pagam-se à parte.',
    indexLabel: 'Categorias do cardápio',
    disclaimer: 'Menu provisório: pratos e preços a confirmar com o restaurante.',
  },
  rail: {
    overline: 'A folhear',
    of: 'de',
    hint: 'Use o índice ou as setas do teclado.',
    scrollHint: 'Role para folhear',
  },
  row: {
    included: 'Incluído',
    extra: 'Extra',
    drink: 'Bebida',
    unavailable: 'Esgotado hoje',
    open: 'Ver o prato',
  },
  empty: {
    title: 'O cardápio está a ser atualizado.',
    body: 'Volte daqui a pouco, ou pergunte à mesa: a equipa diz-lhe o que há hoje.',
  },
  dish: {
    includedLong: 'Incluído no rodízio',
    extraLong: 'Extra · paga-se à parte',
    drinkLong: 'Bebida · paga-se à parte',
    // The menu data has no pieces, allergens or spice level yet (tech-debt: the client's menu,
    // 13 Jan). Never guess allergens: the rows say they are still to be confirmed.
    details: [
      { label: 'Peças', value: example('A confirmar') },
      { label: 'Alergénios', value: example('A confirmar com o restaurante') },
      { label: 'Picante', value: example('A confirmar') },
    ],
    previous: 'Anterior',
    next: 'Seguinte',
    close: 'Fechar',
    videoLabel: 'Vídeo provisório',
    videoAlt: 'Pratos do rodízio a serem preparados na cozinha.',
    pause: 'Pausar o vídeo',
    play: 'Reproduzir o vídeo',
    provisional: 'Descrição e vídeo provisórios.',
  },
} as const

/** Category photos by slug (provisional, docs/guides/images.md). The Home booklet uses the same. */
export const categoryPhotos: Readonly<Record<string, { src: string; alt: string }>> =
  Object.fromEntries(
    home.cardapio.pages.map((page) => [page.slug, { src: page.photo, alt: page.photoAlt }]),
  )

/** Categories from here on use the dark "Para terminar" palette (Figma 112:981, states 07–08). */
export const DARK_FROM_SLUG = 'sobremesas'
