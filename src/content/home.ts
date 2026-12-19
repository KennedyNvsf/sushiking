import { example } from './example'

/**
 * Home (/) strings, from Figma Home / Desktop 35:401 and Home / Mobile 24:149. Where the two
 * frames word something differently, both versions are kept (`desktop` / `mobile`).
 */
export const home = {
  meta: {
    title: 'Sushi King · Rodízio de sushi em Vila Nova de Famalicão',
  },
  hero: {
    overline: 'Sushi · Cozinha chinesa · Rodízio',
    headline: ['Feito na hora.', 'À vontade.'],
    lead: 'Rodízio de sushi e cozinha chinesa, servido ronda a ronda no centro de Famalicão.',
    primary: { label: 'Reservar mesa', href: '/reservar' },
    secondaryDesktop: { label: 'Ver o cardápio', href: '/cardapio' },
    secondaryMobile: { label: 'Ver preços', href: '/precos' },
    rail: { lunch: 'Almoço', dinner: 'Jantar', today: 'Hoje' },
    photoAlt: 'Camarão e novilho na chapa, a chiar, num prato de ferro sobre madeira.',
    caption: 'Camarão e novilho na chapa',
  },
  precos: {
    overline: 'Preços',
    title: 'Rodízio até rebentar.',
    leadDesktop:
      'Um preço fixo, sem limite de rondas. Peça a partir da mesa, quantas vezes quiser.',
    leadMobile: 'Um preço fixo. Peça as rondas que quiser, a partir da mesa.',
    perPerson: 'por pessoa · rodízio à vontade',
    cardNote: 'Bebidas e pratos assinalados com € são cobrados à parte.',
    included: { label: 'Incluído', value: 'Sushi, sashimi, temaki, cozinha chinesa, sobremesas' },
    extra: { label: 'À parte', value: 'Bebidas e pratos com €' },
    photoAlt: 'Mesa redonda num recanto de madeira, com uma cerejeira pintada na parede.',
  },
  feitoNaHora: {
    overline: 'Feito na hora',
    title: ['Por fora, braseado.', 'Por dentro, cremoso.'],
    leadDesktop:
      'Nada espera num tabuleiro. Cada peça sai da cozinha quando a pede, ronda a ronda.',
    leadMobile: 'Nada espera num tabuleiro. Cada peça sai da cozinha quando a pede.',
    stages: ['Cru', 'Maçarico', 'Braseado'],
    rawAlt: 'Nigiri de salmão cru, com o maçarico aceso.',
    searedAlt: 'O mesmo nigiri depois de braseado.',
    rawLabel: 'Cru',
    searedLabel: 'Braseado',
  },
  cardapio: {
    overline: 'O cardápio',
    title: 'Conheça o nosso cardápio.',
    leadDesktop:
      'Quase tudo está incluído no rodízio. Os pratos com € pagam-se à parte. Passe as páginas ou escolha uma categoria.',
    leadMobile: 'Quase tudo está incluído no rodízio. Os pratos com € pagam-se à parte.',
    link: { label: 'Ver o cardápio', href: '/cardapio' },
    indexLabel: 'Categorias do cardápio',
    progressHint: 'Role para folhear',
    // The booklet cover (Figma 40:496): emblem, wordmark and the printed index.
    cover: { label: 'Cardápio · Rodízio' },
    footer: 'Sushi King · Cardápio',
    // One page per category (storyboard 40:489). Dishes follow the menu seed (#6): examples until
    // the client sends the real menu. Photos are provisional (docs/guides/images.md).
    pages: example([
      {
        slug: 'entradas',
        name: 'Entradas',
        photo: '/images/home/cardapio/entradas.jpg',
        photoAlt: 'Entradas do rodízio servidas na mesa.',
        dishes: [
          { name: 'Crepe de legumes', note: 'Estaladiço, com molho agridoce.', kind: 'incluido' },
          { name: 'Sushi frito', note: 'Roll panado com queijo creme.', kind: 'incluido' },
          { name: 'Gyoza de camarão', note: 'Seis unidades, grelhadas na chapa.', kind: 'extra' },
        ],
      },
      {
        slug: 'sushi-sashimi',
        name: 'Sushi & Sashimi',
        photo: '/images/home/cardapio/sushi-sashimi.jpg',
        photoAlt: 'Peças de sushi e sashimi num prato.',
        dishes: [
          { name: 'Sashimi de salmão', note: 'Fatias finas, cortadas na hora.', kind: 'incluido' },
          { name: 'Nigiri braseado', note: 'Passado no maçarico à sua frente.', kind: 'incluido' },
          {
            name: 'Uramaki aburi teriyaki',
            note: 'Salmão braseado, abacate, sésamo.',
            kind: 'incluido',
          },
          { name: 'Sashimi de atum', note: 'Atum vermelho, quando disponível.', kind: 'extra' },
        ],
      },
      {
        slug: 'temaki',
        name: 'Temaki',
        photo: '/images/home/cardapio/temaki.jpg',
        photoAlt: 'Temakis em cone de alga.',
        dishes: [
          { name: 'Temaki de salmão', note: 'Cone de alga com arroz e salmão.', kind: 'incluido' },
          { name: 'Temaki de camarão panado', note: 'Com maionese picante.', kind: 'incluido' },
        ],
      },
      {
        slug: 'especiais',
        name: 'Especiais',
        photo: '/images/home/cardapio/especiais.jpg',
        photoAlt: 'Especiais da casa no prato.',
        dishes: [
          {
            name: 'Gunkan de salmão picante',
            note: 'Salmão picado com maionese picante.',
            kind: 'incluido',
          },
          { name: 'Barco do chef', note: 'Seleção da cozinha, para partilhar.', kind: 'extra' },
        ],
      },
      {
        slug: 'cozinha-chinesa',
        name: 'Cozinha chinesa',
        photo: '/images/home/hero-camarao-novilho-chapa.jpg',
        photoAlt: 'Camarão e novilho na chapa, num prato de ferro.',
        dishes: [
          {
            name: 'Camarão e novilho na chapa',
            note: 'Servido a chiar, com cebola e pimento.',
            kind: 'incluido',
          },
          { name: 'Arroz chau-chau', note: 'Ovo, fiambre e ervilhas.', kind: 'incluido' },
          { name: 'Massa frita com legumes', note: null, kind: 'incluido' },
        ],
      },
      {
        slug: 'grelhados',
        name: 'Grelhados',
        photo: '/images/home/cardapio/grelhados.jpg',
        photoAlt: 'Espetadas grelhadas com molho teriyaki.',
        dishes: [
          { name: 'Espetadas de frango', note: 'Grelhadas, com molho teriyaki.', kind: 'incluido' },
          { name: 'Espetadas de camarão', note: null, kind: 'incluido' },
        ],
      },
      {
        slug: 'sobremesas',
        name: 'Sobremesas',
        photo: '/images/home/cardapio/sobremesas.jpg',
        photoAlt: 'Sobremesa da casa num prato.',
        dishes: [
          { name: 'Gelado frito', note: 'Baunilha em massa crocante.', kind: 'incluido' },
          { name: 'Fruta da época', note: null, kind: 'incluido' },
        ],
      },
      {
        slug: 'bebidas',
        name: 'Bebidas',
        photo: '/images/home/bebida-maracuja.jpg',
        photoAlt: 'Sumo de maracujá natural num copo.',
        dishes: [
          { name: 'Água das Pedras', note: null, kind: 'bebida' },
          { name: 'Sumo de maracujá', note: 'Natural, feito na hora.', kind: 'bebida' },
          { name: 'Cerveja Asahi', note: '33 cl', kind: 'bebida' },
        ],
      },
    ] as const),
    included: 'Incluído',
    extra: 'Extra',
    drink: 'Bebida',
    // Extras and drinks: example price until the client's menu (seed uses 0 too).
    examplePriceCents: example(0),
    disclaimer: 'Menu provisório: nomes e preços a confirmar com o restaurante.',
  },

  salao: {
    overline: 'O salão',
    title: ['Entre. A mesa', 'está à espera.'],
    // Static until the scroll walk (#18), so without "Role para atravessar o salão".
    lead: 'Parede verde, mesas em carvalho e luz quente.',
    stages: ['Entrada', 'Salão', 'A parede'],
    photoAlt: 'A entrada do salão: mesas de madeira, parede verde e luz quente.',
    startLabel: 'Entrada',
    endLabel: 'A parede',
  },
  reservar: {
    overline: 'Reservar',
    title: 'Reserve a sua mesa.',
    // Figma promises an SMS confirmation and reminder; there is no SMS (CLAUDE.md), so the
    // confirmation is on screen. Copy change to confirm with the lead and design.
    lead: 'Reservas para hoje, com disponibilidade em tempo real. A confirmação aparece no ecrã, com o código da reserva.',
    steps: [
      { label: '1 · Hoje', value: 'Almoço ou jantar, só para hoje.' },
      { label: '2 · Pessoas', value: 'De 1 a 4 pessoas. Para mais, ou outro dia, ligue-nos.' },
      {
        label: '3 · Hora',
        value: 'Chegadas de 30 em 30 minutos, com os lugares livres em tempo real.',
      },
    ],
    cta: { label: 'Reservar mesa', href: '/reservar' },
  },
  pecaNaMesa: {
    overline: 'Peça na mesa',
    title: ['Ronda a ronda,', 'sem esperar.'],
    lead: 'Cada mesa tem o seu código. Pede do telemóvel, a cozinha recebe com o número da mesa, e a próxima ronda é só voltar a tocar.',
    steps: [
      { number: '01', title: 'Leia o código', tag: 'QR na mesa' },
      { number: '02', title: 'Escolha a ronda', tag: 'Menu' },
      { number: '03', title: 'Envie', tag: '1 segundo' },
      { number: '04', title: 'Repita', tag: 'À vontade' },
    ],
    // Step shown without scroll (no JS, reduced motion, before the guest taps): 02, as drawn.
    activeStep: 1,
    note: 'Sem app, sem registo. Pratos com € são cobrados à parte.',
    // The phone and table tent are a decorative illustration of the QR app (Figma 58:84).
    phone: {
      table: 'Mesa 7 · Jantar',
      question: 'O que vai ser?',
      tabs: ['Sushi', 'Quentes', 'Especiais', 'Bebidas'],
      items: [
        {
          name: 'Uramaki aburi',
          kind: 'incluido',
          photo: '/images/home/cardapio-uramaki-aburi.jpg',
        },
        { name: 'Nigiri', kind: 'incluido', photo: '/images/home/cardapio-uramaki-aburi.jpg' },
        { name: 'Crocante', kind: 'extra', photo: '/images/home/prato-crocante.jpg' },
        { name: 'Maracujá', kind: 'bebida', photo: '/images/home/bebida-maracuja.jpg' },
      ],
      included: 'Incluído',
      extra: 'Extra',
      drink: 'Bebida',
      round: 'Ronda 3',
      basket: '5 pratos · 1 extra',
      send: 'Enviar ronda',
      tentTable: 'Mesa 7',
      tentHint: 'Aponte a câmara',
      toast: 'Ronda 3 enviada para a cozinha.',
      // Step 04 (Repita): the next, empty round. Not drawn in Figma (tech-debt: phone screens).
      nextRound: 'Ronda 4',
      nextBasket: 'Escolha a próxima ronda',
    },
  },
  takeaway: {
    overline: 'Takeaway',
    title: ['Em casa,', 'também.'],
    leadDesktop:
      'O mesmo sushi, feito na hora e fechado em saco de papel. Entregamos pela Uber Eats e pela Bolt Food, ou levante no balcão.',
    leadMobile:
      'O mesmo sushi, feito na hora e fechado em saco de papel. Pela Uber Eats, pela Bolt Food, ou levante no balcão.',
    delivery: 'Entrega em Famalicão',
    pickup: 'Levantar no balcão',
    illustrationAlt:
      'Um estafeta de scooter entrega um saco de papel do Sushi King à porta de casa.',
  },
  horario: {
    overline: 'Horário e localização',
    title: 'Venha conhecer-nos.',
    labels: { lunch: 'Almoço', dinner: 'Jantar', address: 'Morada', contact: 'Contacto' },
    directions: 'Obter direções',
    call: 'Ligar',
    closingDays: example('Dias de fecho a confirmar com o restaurante.'),
    entranceAlt: 'A entrada do Sushi King na Travessa Ana Plácido.',
    mapPlaceholder: 'Mapa em breve',
  },
} as const
