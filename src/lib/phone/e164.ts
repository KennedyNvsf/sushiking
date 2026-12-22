/** Phone numbers stored as E.164 (+351912345678): contact messages and bookings. */

/**
 * Portuguese mobile and landline numbers written any common way ("912 345 678", "+351912345678",
 * "00351 252 217 286") become E.164. Other countries must start with + or 00. Null when invalid.
 */
export function toE164(raw: string): string | null {
  const compact = raw.replace(/[\s().-]/g, '')
  let digits: string
  if (compact.startsWith('+')) digits = compact.slice(1)
  else if (compact.startsWith('00')) digits = compact.slice(2)
  else if (/^[239]\d{8}$/.test(compact)) digits = `351${compact}`
  else return null
  if (!/^[1-9]\d{7,14}$/.test(digits)) return null
  if (digits.startsWith('351') && !/^351[239]\d{8}$/.test(digits)) return null
  return `+${digits}`
}

/** "+351 912 345 678" for Portuguese numbers; other numbers as stored (E.164). */
export function formatPhone(e164: string): string {
  const pt = /^\+351(\d{3})(\d{3})(\d{3})$/.exec(e164)
  return pt ? `+351 ${pt[1]} ${pt[2]} ${pt[3]}` : e164
}
