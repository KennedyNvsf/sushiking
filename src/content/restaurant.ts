import { example } from './example'

/** Facts about the restaurant used across pages. Real unless wrapped in example(). */
export const restaurant = {
  hours: {
    lunch: { opens: '12:00', closes: '15:00' },
    dinner: { opens: '19:00', closes: '23:00' },
  },
  address: {
    street: 'Tv. Ana Plácido 46',
    postcode: '4760-120',
    city: 'Vila Nova de Famalicão',
  },
  // Example until the client confirms (CLAUDE.md, Content).
  phone: { display: example('252 217 286'), tel: example('+351252217286') },
  instagram: {
    handle: '@sushikingfamalicao',
    url: 'https://www.instagram.com/sushikingfamalicao/',
  },
} as const

/** "12:00 – 15:00" */
export const formatHours = (service: { opens: string; closes: string }) =>
  `${service.opens} – ${service.closes}`

/** Google Maps directions to the restaurant (outbound link). */
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${restaurant.address.street}, ${restaurant.address.postcode} ${restaurant.address.city}`,
)}`
