/**
 * Release guard rules (ticket #22). Each rule is a pure function over file contents and returns
 * findings; scripts/check-release.ts gathers the inputs and prints the report. Run before launch:
 * `pnpm check:release` (fails) or `pnpm check:release --warn` (reports, exit 0).
 */

export type SourceFile = { path: string; content: string }
export type Finding = { rule: string; message: string }

/** Marks copy and values that are examples until the client sends the real ones (CLAUDE.md). */
export const EXAMPLE_MARKER = 'example('
/** Marks code that must change before go-live. */
export const LAUNCH_TODO = 'TODO(launch)'
/** Tag in docs/tech-debt.md for rows that must be resolved before launch. */
export const BLOCKS_LAUNCH = '[blocks launch]'

/** Production must set these (Vercel, production environment). */
export const REQUIRED_PRODUCTION_ENV = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'NEXT_PUBLIC_SITE_URL',
  'NEXT_PUBLIC_SENTRY_DSN',
  'SUPABASE_SERVICE_ROLE_KEY',
  'SENTRY_AUTH_TOKEN',
] as const

const IMAGE_FILE = /\.(svg|png|jpe?g|webp|avif|gif|ico|mp4|webm)$/i
const NOT_FINAL = new Set(['provisional', 'placeholder'])

function lineOf(content: string, index: number) {
  return content.slice(0, index).split('\n').length
}

function findAll(
  files: readonly SourceFile[],
  needle: string,
  rule: string,
  describe: (file: SourceFile, line: number) => string,
) {
  const findings: Finding[] = []
  for (const file of files) {
    let index = file.content.indexOf(needle)
    while (index !== -1) {
      findings.push({ rule, message: describe(file, lineOf(file.content, index)) })
      index = file.content.indexOf(needle, index + needle.length)
    }
  }
  return findings
}

/** Example copy or values still in src/content (wrapped in example(...)). */
export function checkExampleContent(contentFiles: readonly SourceFile[]): Finding[] {
  return findAll(
    contentFiles.filter((file) => !file.path.endsWith('example.ts')),
    EXAMPLE_MARKER,
    'example-content',
    (file, line) =>
      `${file.path}:${line} still uses example(...): replace with the client's real copy`,
  )
}

/** TODO(launch) left anywhere in the code. */
export function checkLaunchTodos(sourceFiles: readonly SourceFile[]): Finding[] {
  return findAll(
    sourceFiles,
    LAUNCH_TODO,
    'launch-todo',
    (file, line) => `${file.path}:${line} has ${LAUNCH_TODO}`,
  )
}

type RegisterRow = { path: string; status: string }

/** Reads the `| \`public/…\` | … | status |` rows of docs/guides/images.md. */
export function parseImageRegister(markdown: string): RegisterRow[] {
  const rows: RegisterRow[] = []
  for (const line of markdown.split('\n')) {
    const match = /^\|\s*`(public\/[^`]+)`\s*\|/.exec(line)
    if (!match?.[1]) continue
    const cells = line
      .split('|')
      .map((cell) => cell.trim())
      .filter(Boolean)
    rows.push({ path: match[1], status: (cells.at(-1) ?? '').toLowerCase() })
  }
  return rows
}

/** Every image in public/ is registered, and none is still provisional or a placeholder. */
export function checkImageRegister(
  publicFiles: readonly string[],
  registerMarkdown: string,
): Finding[] {
  const rows = parseImageRegister(registerMarkdown)
  const registered = new Map(rows.map((row) => [row.path, row.status]))
  const findings: Finding[] = []

  for (const file of publicFiles.filter((path) => IMAGE_FILE.test(path))) {
    const status = registered.get(file)
    if (status === undefined) {
      findings.push({ rule: 'image-register', message: `${file} is not in docs/guides/images.md` })
    } else if (NOT_FINAL.has(status)) {
      findings.push({ rule: 'image-register', message: `${file} is still ${status}` })
    }
  }
  for (const row of rows) {
    if (!publicFiles.includes(row.path)) {
      findings.push({
        rule: 'image-register',
        message: `${row.path} is registered but missing from public/`,
      })
    }
  }
  return findings
}

/** Production environment variables present and non-empty. */
export function checkProductionEnv(env: Readonly<Record<string, string | undefined>>): Finding[] {
  return REQUIRED_PRODUCTION_ENV.filter((name) => !env[name]).map((name) => ({
    rule: 'production-env',
    message: `${name} is not set`,
  }))
}

/** Rows of docs/tech-debt.md tagged [blocks launch]. */
export function checkLaunchBlockingDebt(techDebtMarkdown: string): Finding[] {
  return techDebtMarkdown
    .split('\n')
    .filter((line) => line.startsWith('|') && line.includes(BLOCKS_LAUNCH))
    .map((line) => {
      const [, number = '?', item = ''] = line.split('|').map((cell) => cell.trim())
      const summary = item.replace(BLOCKS_LAUNCH, '').replace(/\*\*/g, '').trim().slice(0, 100)
      return { rule: 'tech-debt', message: `#${number} blocks launch: ${summary}` }
    })
}

/** Turbopack builds fail when a plugin injects a webpack config (Next.js 16). */
export function checkNoWebpackConfig(nextConfigSource: string): Finding[] {
  return /\bwebpack\s*[:(]/.test(nextConfigSource)
    ? [
        {
          rule: 'next-config',
          message: 'next.config.ts defines a webpack config; production builds use Turbopack',
        },
      ]
    : []
}
