/**
 * The restaurant's clock: "today", slots and no-shows are Europe/Lisbon, whatever the visitor's
 * or the server's time zone (CLAUDE.md, Data model). Instants are stored in UTC.
 */
export const RESTAURANT_TIME_ZONE = 'Europe/Lisbon'

/** "YYYY-MM-DD" for the given instant's date in Lisbon. */
export function lisbonToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: RESTAURANT_TIME_ZONE }).format(now)
}

const clock = new Intl.DateTimeFormat('pt-PT', {
  timeZone: RESTAURANT_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

/** "19:30": an instant as Lisbon wall-clock time. */
export function lisbonTime(at: Date | string): string {
  return clock.format(typeof at === 'string' ? new Date(at) : at)
}

const part = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('pt-PT', { timeZone: RESTAURANT_TIME_ZONE, ...options })
const weekday = part({ weekday: 'long' })
const dayOfMonth = part({ day: 'numeric' })
// Formatted on its own: combined with a weekday, pt-PT writes the month as a number.
const monthShort = part({ month: 'short' })

/** "sábado 20 dez": the day as the booking screens write it (Figma 97:299). */
export function lisbonDayLabel(at: Date | string): string {
  const date = typeof at === 'string' ? new Date(at) : at
  return `${weekday.format(date)} ${dayOfMonth.format(date)} ${monthShort.format(date).replace('.', '')}`
}
