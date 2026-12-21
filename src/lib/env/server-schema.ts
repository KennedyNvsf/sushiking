import { z } from 'zod'

import { formatIssues, required } from './public-schema'

/** Server-only. Never imported from client code (see ./server.ts). */
export const serverEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: required(z.string().min(1)),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>

/** Names that must never carry the NEXT_PUBLIC_ prefix (they would ship to the browser). */
const SECRET_NAME = /SERVICE_ROLE|SECRET|AUTH_TOKEN|PASSWORD|PRIVATE/i

export function findPublicSecretNames(names: readonly string[]): string[] {
  return names.filter((name) => name.startsWith('NEXT_PUBLIC_') && SECRET_NAME.test(name))
}

export function parseServerEnv(raw: Record<string, string | undefined>): ServerEnv {
  const leaked = findPublicSecretNames(Object.keys(raw))
  if (leaked.length > 0) {
    throw new Error(`Secrets must not use the NEXT_PUBLIC_ prefix: ${leaked.join(', ')}`)
  }
  const result = serverEnvSchema.safeParse(raw)
  if (!result.success) {
    throw new Error(`Invalid server environment variables:\n${formatIssues(result.error)}`)
  }
  return result.data
}
