/** The guest's manage link for a booking (ticket #9). The token is shown once, on Confirmado. */
export function manageLink(token: string): string {
  return `/reservar/gerir?t=${token}`
}
