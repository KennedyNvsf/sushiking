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
