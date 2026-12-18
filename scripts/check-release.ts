// Strict pre-launch guard (CLAUDE.md: `pnpm check:release`). Fails until the product is ready to
// go live; `--warn` prints the same report and exits 0. Rules: scripts/release-checks.ts.
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'

import {
  checkExampleContent,
  checkImageRegister,
  checkLaunchBlockingDebt,
  checkLaunchTodos,
  checkNoWebpackConfig,
  checkProductionEnv,
  type Finding,
  type SourceFile,
} from './release-checks.ts'

const root = process.cwd()
const warnOnly = process.argv.includes('--warn')

async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(join(root, dir), { withFileTypes: true, recursive: true })
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(root, join(entry.parentPath, entry.name)).split(sep).join('/'))
}

async function readSources(dir: string, pattern: RegExp): Promise<SourceFile[]> {
  const paths = (await listFiles(dir)).filter((path) => pattern.test(path))
  return Promise.all(
    paths.map(async (path) => ({ path, content: await readFile(join(root, path), 'utf8') })),
  )
}

const [contentFiles, sourceFiles, publicFiles, imageRegister, techDebt, nextConfig] =
  await Promise.all([
    readSources('src/content', /\.tsx?$/),
    readSources('src', /\.(tsx?|css)$/),
    listFiles('public'),
    readFile(join(root, 'docs/guides/images.md'), 'utf8'),
    readFile(join(root, 'docs/tech-debt.md'), 'utf8'),
    readFile(join(root, 'next.config.ts'), 'utf8'),
  ])

const sections: [string, Finding[]][] = [
  ['Example content in src/content', checkExampleContent(contentFiles)],
  ['TODO(launch) in the code', checkLaunchTodos(sourceFiles)],
  ['Image register (docs/guides/images.md)', checkImageRegister(publicFiles, imageRegister)],
  ['Production environment variables', checkProductionEnv(process.env)],
  ['Tech debt tagged [blocks launch]', checkLaunchBlockingDebt(techDebt)],
  ['Next.js config', checkNoWebpackConfig(nextConfig)],
]

let total = 0
for (const [title, findings] of sections) {
  total += findings.length
  console.warn(
    `${findings.length === 0 ? '✓' : '✗'} ${title}${findings.length ? ` (${findings.length})` : ''}`,
  )
  for (const finding of findings) console.warn(`    - ${finding.message}`)
}

if (total === 0) {
  console.warn('\nRelease guard passed: ready to launch.')
} else {
  console.warn(
    `\nRelease guard: ${total} issue(s) to resolve before launch.${warnOnly ? ' (--warn: not failing)' : ''}`,
  )
  if (!warnOnly) process.exit(1)
}
