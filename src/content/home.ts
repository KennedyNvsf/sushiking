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
    leadDesktop: 'Quase tudo está incluído no rodízio. Os pratos com € pagam-se à parte.',
    leadMobile: 'Quase tudo está incluído no rodízio. Os pratos com € pagam-se à parte.',
    link: { label: 'Ver o cardápio', href: '/cardapio' },
    categories: [
      { slug: 'entradas', name: 'Entradas' },
      { slug: 'sushi-sashimi', name: 'Sushi & Sashimi' },
      { slug: 'temaki', name: 'Temaki' },
      { slug: 'especiais', name: 'Especiais' },
      { slug: 'cozinha-chinesa', name: 'Cozinha chinesa' },
      { slug: 'grelhados', name: 'Grelhados' },
      { slug: 'sobremesas', name: 'Sobremesas' },
      { slug: 'bebidas', name: 'Bebidas' },
    ],
    activeSlug: 'sushi-sashimi',
    // The booklet page shown on Home (Figma 36:457): example dishes until the real menu.
    page: {
      number: '02',
      name: 'Sushi & Sashimi',
      footer: 'Sushi King · Cardápio',
      pageNumber: '3',
      dishes: example([
        { name: 'Sashimi de salmão', note: 'Fatias finas, cortadas na hora.', extraCents: null },
        {
          name: 'Nigiri de salmão braseado',
          note: 'Passado no maçarico à sua frente.',
          extraCents: null,
        },
        {
          name: 'Uramaki aburi teriyaki',
          note: 'Salmão braseado, abacate, sésamo.',
          extraCents: null,
        },
        {
          name: 'Gunkan de salmão picante',
          note: 'Salmão picado com maionese picante.',
          extraCents: null,
        },
        { name: 'Hossomaki de pepino', note: 'Simples e fresco.', extraCents: null },
        { name: 'Sashimi de atum', note: 'Atum vermelho, quando disponível.', extraCents: 0 },
      ] as const),
    },
    included: 'Incluído',
    extra: 'Extra',
    photoAlt: 'Uramaki aburi com molho teriyaki.',
    photoCaption: 'Uramaki aburi com molho teriyaki',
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
    activeStep: '02',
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
