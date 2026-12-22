import { redirect } from 'next/navigation'

/** /staff → the first section (Reservas, which every role has). */
export default function StaffHome() {
  redirect('/staff/reservas')
}
