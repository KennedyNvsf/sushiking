import { staff } from '@/content/staff'

/** Reservas (#17 fills it): today's bookings, Chegou / Não veio / Desfazer, phone bookings. */
export default function StaffReservasPage() {
  return (
    <main className="px-6 py-8 lg:px-8">
      <h1 className="text-fg text-h4">{staff.nav.reservas}</h1>
      <p className="mt-2 text-fg-muted text-body-m">{staff.soon.reservas}</p>
    </main>
  )
}
