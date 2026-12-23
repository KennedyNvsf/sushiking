import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'

import { createClient } from '@supabase/supabase-js'

import type { Database } from '../../src/lib/supabase/database.types'

import { readLocalSupabase } from './local-supabase'

/**
 * Seeds the local database for the #19 journey, from scratch on every run:
 * - empties bookings, messages and rate limits;
 * - opens today all day (lunch to 16:59, dinner from 17:00, last arrival 23:00) so there is a
 *   free slot whatever time the journey runs, and adds one booking already 5 minutes late (for
 *   Gerente's Não veio);
 * - creates the Gerente and Sala logins with a fresh random password, passed to the tests in
 *   process.env (Playwright workers inherit it). Nothing is printed.
 */
const DB_CONTAINER = 'supabase_db_sushiking'

const SEED_SQL = `
delete from public.reservations;
delete from public.contact_messages;
delete from public.rate_limits;
delete from public.closures;
update public.service_periods set opens_at = '00:00', last_arrival = '16:00', closes_at = '16:59' where service = 'almoco';
update public.service_periods set opens_at = '17:00', last_arrival = '23:00', closes_at = '23:59' where service = 'jantar';
insert into public.reservations (code, arrival_at, party_size, status, source, guest_name, phone_e164)
values ('LATE22', date_trunc('minute', now()) - interval '5 minutes', 2, 'confirmed', 'phone', 'Teste Atrasado', '+351910000001');
select private.refresh_slot_availability();
`

export const STAFF = {
  gerente: 'gerente@journey.test',
  sala: 'sala@journey.test',
} as const

export default async function setup() {
  const local = readLocalSupabase()

  execFileSync(
    'docker',
    ['exec', '-i', DB_CONTAINER, 'psql', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q'],
    {
      input: SEED_SQL,
      stdio: ['pipe', 'ignore', 'inherit'],
    },
  )

  const admin = createClient<Database>(local.url, local.serviceKey, {
    auth: { persistSession: false },
  })
  const password = randomBytes(18).toString('base64url')
  const { data: list, error: listError } = await admin.auth.admin.listUsers({ perPage: 200 })
  if (listError) throw listError

  for (const [role, email] of Object.entries(STAFF)) {
    const existing = list.users.find((user) => user.email === email)
    const { data, error } = existing
      ? await admin.auth.admin.updateUserById(existing.id, { password })
      : await admin.auth.admin.createUser({ email, password, email_confirm: true })
    if (error) throw error
    const { error: profileError } = await admin
      .from('staff_profiles')
      .upsert({ user_id: data.user.id, role: role as 'gerente' | 'sala', display_name: role })
    if (profileError) throw profileError
  }

  process.env.JOURNEY_STAFF_PASSWORD = password
  process.env.JOURNEY_SUPABASE_URL = local.url
  process.env.JOURNEY_SERVICE_KEY = local.serviceKey
}
