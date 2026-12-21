import 'server-only'

import { parseServerEnv, type ServerEnv } from './server-schema'

let cached: ServerEnv | undefined

/** Server-only environment. Importing this file from a Client Component fails the build. */
export function getServerEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env)
  return cached
}
