// Creates (or updates) a shared staff login and its profile (ticket #50, ADR-004).
//
//   pnpm staff:create --email sala@exemplo.pt --role sala --name Sala
//
// The password is read from the STAFF_PASSWORD environment variable, never from the command
// line (it would land in shell history) and never from the repository. Needs
// NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment (.env.local for the
// local stack). Against the demo or production project this creates a real account: only with
// the lead's approval (CLAUDE.md, Approvals).
import { createClient } from '@supabase/supabase-js'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    email: { type: 'string' },
    role: { type: 'string' },
    name: { type: 'string' },
  },
})

const ROLES = new Set(['sala', 'gerente'])
const fail = (message) => {
  console.error(message)
  process.exit(1)
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const password = process.env.STAFF_PASSWORD

if (!values.email || !values.role || !values.name) {
  fail('Usage: pnpm staff:create --email <email> --role sala|gerente --name <display name>')
}
if (!ROLES.has(values.role)) fail(`Unknown role "${values.role}": use sala or gerente.`)
if (!url || !serviceKey) fail('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.')
if (!password || password.length < 12) fail('Set STAFF_PASSWORD (at least 12 characters).')

const admin = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

// Find the user if it exists (shared logins are few: one page is enough).
const { data: list, error: listError } = await admin.auth.admin.listUsers({ perPage: 200 })
if (listError) fail(`Could not list users: ${listError.message}`)
const existing = list.users.find((user) => user.email?.toLowerCase() === values.email.toLowerCase())

let userId
if (existing) {
  const { error } = await admin.auth.admin.updateUserById(existing.id, { password })
  if (error) fail(`Could not update the password: ${error.message}`)
  userId = existing.id
} else {
  const { data, error } = await admin.auth.admin.createUser({
    email: values.email,
    password,
    email_confirm: true,
  })
  if (error) fail(`Could not create the user: ${error.message}`)
  userId = data.user.id
}

const { error: profileError } = await admin
  .from('staff_profiles')
  .upsert({ user_id: userId, role: values.role, display_name: values.name })
if (profileError) fail(`Could not save the profile: ${profileError.message}`)

process.stdout.write(`${existing ? 'Updated' : 'Created'} ${values.email} as ${values.role}.\n`)
