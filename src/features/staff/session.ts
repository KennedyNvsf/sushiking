import 'server-only'

import { z } from 'zod'

import { createClient } from '@/lib/supabase/server'

/**
 * Who is using the staff app (#16, ADR-004). The role comes from the verified access token
 * (getClaims checks its signature), set by the custom access token hook from staff_profiles.
 * The UI only uses it to choose what to show: every query is still enforced by RLS.
 */
export const STAFF_ROLES = ['sala', 'gerente'] as const
export type StaffRole = (typeof STAFF_ROLES)[number]

export type StaffSession =
  | { kind: 'signed_out' }
  | { kind: 'no_role'; email: string }
  | { kind: 'staff'; role: StaffRole; email: string }

const claimsSchema = z.object({
  email: z.string().optional(),
  staff_role: z.enum(STAFF_ROLES).optional(),
})

export async function getStaffSession(): Promise<StaffSession> {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  if (error || !data) return { kind: 'signed_out' }
  const claims = claimsSchema.safeParse(data.claims)
  const email = claims.success ? (claims.data.email ?? '') : ''
  if (!claims.success || !claims.data.staff_role) return { kind: 'no_role', email }
  return { kind: 'staff', role: claims.data.staff_role, email }
}

/** The sections each role sees, in tab order. */
export const SECTIONS: Record<StaffRole, readonly ('reservas' | 'mensagens')[]> = {
  sala: ['reservas'],
  gerente: ['reservas', 'mensagens'],
}
