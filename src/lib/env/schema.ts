import { z } from 'zod'

/** Treat `KEY=` (empty, as in .env.example) the same as an unset variable. */
const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value)
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(emptyToUndefined, schema.optional())
const required = <T extends z.ZodType>(schema: T) => z.preprocess(emptyToUndefined, schema)

/** Inlined into the browser bundle. Only values that are safe to publish. */
export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: required(z.url()),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: required(z.string().min(1)),
  NEXT_PUBLIC_SITE_URL: required(z.url()),
  NEXT_PUBLIC_SENTRY_DSN: optional(z.url()),
})

/** Server-only. Never imported from client code (see ./server.ts). */
export const serverEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: required(z.string().min(1)),
})

export type PublicEnv = z.infer<typeof publicEnvSchema>
export type ServerEnv = z.infer<typeof serverEnvSchema>

/** Names that must never carry the NEXT_PUBLIC_ prefix (they would ship to the browser). */
const SECRET_NAME = /SERVICE_ROLE|SECRET|AUTH_TOKEN|PASSWORD|PRIVATE/i

export function findPublicSecretNames(names: readonly string[]): string[] {
  return names.filter((name) => name.startsWith('NEXT_PUBLIC_') && SECRET_NAME.test(name))
}

function formatIssues(error: z.ZodError): string {
  return error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`).join('\n')
}

export function parsePublicEnv(raw: Record<string, string | undefined>): PublicEnv {
  const result = publicEnvSchema.safeParse(raw)
  if (!result.success) {
    throw new Error(`Invalid public environment variables:\n${formatIssues(result.error)}`)
  }
  return result.data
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
