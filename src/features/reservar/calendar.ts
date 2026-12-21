/**
 * "Adicionar ao calendário" (Confirmado, Figma 97:483): a one-event .ics built in the browser, so
 * no personal data leaves the page. Times in UTC; the expected stay (100 min) is the duration.
 */
const pad = (n: number) => String(n).padStart(2, '0')
const icsDate = (d: Date) =>
  `${String(d.getUTCFullYear())}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`
const escape = (text: string) => text.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')

export function bookingIcs(input: {
  code: string
  arrivalAt: string
  title: string
  location: string
  description: string
  stayMinutes?: number
}): string {
  const start = new Date(input.arrivalAt)
  const end = new Date(start.getTime() + (input.stayMinutes ?? 100) * 60_000)
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sushi King//Reservas//PT',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${input.code}@sushiking`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${escape(input.title)}`,
    `LOCATION:${escape(input.location)}`,
    `DESCRIPTION:${escape(input.description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
