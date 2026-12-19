import { formatHours, restaurant } from '@/content/restaurant'

/**
 * The hero's "Hoje" line (Figma 55:577 desktop "Aberto · 19:00 – 23:00", 83:15 mobile "Aberto até
 * 23:00"), from the time in Lisbon. Pure, so it is unit-tested; the client component feeds it the
 * clock. Closing days are not known yet (tech-debt), so only the hours decide.
 */
export type TodayVariant = 'long' | 'short'

const toMinutes = (hhmm: string) => {
  const [hours = 0, minutes = 0] = hhmm.split(':').map(Number)
  return hours * 60 + minutes
}

/** Minutes since midnight in Europe/Lisbon for a given instant. */
export function lisbonMinutes(date: Date): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Lisbon',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0)
  return get('hour') * 60 + get('minute')
}

export function todayStatus(minutes: number, variant: TodayVariant): string {
  const { lunch, dinner } = restaurant.hours
  const open = (service: { opens: string; closes: string }) =>
    variant === 'long' ? `Aberto · ${formatHours(service)}` : `Aberto até ${service.closes}`

  if (minutes < toMinutes(lunch.opens)) return `Abre às ${lunch.opens}`
  if (minutes < toMinutes(lunch.closes)) return open(lunch)
  if (minutes < toMinutes(dinner.opens)) return `Abre às ${dinner.opens}`
  if (minutes < toMinutes(dinner.closes)) return open(dinner)
  return `Abre amanhã às ${lunch.opens}`
}

/** Shown before the clock is known (server render, JavaScript off): both services. */
export const todayFallback = `${formatHours(restaurant.hours.lunch)} · ${formatHours(restaurant.hours.dinner)}`
