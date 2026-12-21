import { z } from 'zod'

/**
 * The public environment schema, on its own so the browser bundle (Supabase browser client →
 * getPublicEnv) never contains a server variable's name. Server variables: ./server-schema.ts.
 */

/** Treat `KEY=` (empty, as in .env.example) the same as an unset variable. */
const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value)
export const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(emptyToUndefined, schema.optional())
export const required = <T extends z.ZodType>(schema: T) => z.preprocess(emptyToUndefined, schema)

/** Inlined into the browser bundle. Only values that are safe to publish. */
export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: required(z.url()),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: required(z.string().min(1)),
  NEXT_PUBLIC_SITE_URL: required(z.url()),
  NEXT_PUBLIC_SENTRY_DSN: optional(z.url()),
})

export type PublicEnv = z.infer<typeof publicEnvSchema>

export function formatIssues(error: z.ZodError): string {
  return error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`).join('\n')
}

export function parsePublicEnv(raw: Record<string, string | undefined>): PublicEnv {
  const result = publicEnvSchema.safeParse(raw)
  if (!result.success) {
    throw new Error(`Invalid public environment variables:\n${formatIssues(result.error)}`)
  }
  return result.data
}
