import { notFound } from 'next/navigation'
import { connection } from 'next/server'

/**
 * Throws a server error on purpose so the Sentry setup (and its scrubbing) can be checked on a
 * local build or a preview: the message carries a fake phone and email that must arrive in Sentry
 * as [phone] and [email]. 404 in production, like /dev/ui. Runs per request (never prerendered).
 */
export async function GET() {
  await connection()
  if (process.env.VERCEL_ENV === 'production') notFound()
  throw new Error('Sentry server test (#23): reserva para Ana, 912 345 678, ana.teste@example.pt')
}
