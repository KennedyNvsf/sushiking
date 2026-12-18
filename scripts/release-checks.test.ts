import { describe, expect, it } from 'vitest'

import {
  checkExampleContent,
  checkImageRegister,
  checkLaunchBlockingDebt,
  checkLaunchTodos,
  checkNoWebpackConfig,
  checkProductionEnv,
  parseImageRegister,
  REQUIRED_PRODUCTION_ENV,
} from './release-checks.ts'

describe('checkExampleContent', () => {
  it('passes when no example(...) is left', () => {
    expect(
      checkExampleContent([{ path: 'src/content/home.ts', content: "heading: 'Sushi King'" }]),
    ).toEqual([])
  })

  it('reports each example(...) with its line', () => {
    const content = "a: 'x',\nphone: example('252 217 286'),\n"
    expect(checkExampleContent([{ path: 'src/content/contactos.ts', content }])).toEqual([
      {
        rule: 'example-content',
        message:
          "src/content/contactos.ts:2 still uses example(...): replace with the client's real copy",
      },
    ])
  })

  it('ignores the helper that defines example()', () => {
    expect(
      checkExampleContent([
        { path: 'src/content/example.ts', content: 'export function example(' },
      ]),
    ).toEqual([])
  })
})

describe('checkLaunchTodos', () => {
  it('passes on ordinary comments', () => {
    expect(checkLaunchTodos([{ path: 'src/a.ts', content: '// TODO: later' }])).toEqual([])
  })

  it('reports TODO(launch)', () => {
    expect(
      checkLaunchTodos([{ path: 'src/a.ts', content: 'x\n// TODO(launch): real URL' }]),
    ).toEqual([{ rule: 'launch-todo', message: 'src/a.ts:2 has TODO(launch)' }])
  })
})

const register = [
  '| File | Used on | Source | Licence | Alt | Status |',
  '| --- | --- | --- | --- | --- | --- |',
  '| `public/ui/spinner.svg` | Button | Figma | own | none | final |',
  '| `public/brand/logo.svg` | Header | Figma | rebuild | label | provisional |',
].join('\n')

describe('image register', () => {
  it('parses path and status', () => {
    expect(parseImageRegister(register)).toEqual([
      { path: 'public/ui/spinner.svg', status: 'final' },
      { path: 'public/brand/logo.svg', status: 'provisional' },
    ])
  })

  it('passes when every image is registered and final', () => {
    expect(
      checkImageRegister(['public/ui/spinner.svg'], register.split('\n').slice(0, 3).join('\n')),
    ).toEqual([])
  })

  it('reports unregistered, provisional and missing files', () => {
    expect(
      checkImageRegister(
        ['public/ui/spinner.svg', 'public/hero.avif', 'public/robots.txt'],
        register,
      ),
    ).toEqual([
      { rule: 'image-register', message: 'public/hero.avif is not in docs/guides/images.md' },
      {
        rule: 'image-register',
        message: 'public/brand/logo.svg is registered but missing from public/',
      },
    ])
    expect(
      checkImageRegister(['public/ui/spinner.svg', 'public/brand/logo.svg'], register),
    ).toEqual([{ rule: 'image-register', message: 'public/brand/logo.svg is still provisional' }])
  })
})

describe('checkProductionEnv', () => {
  it('passes when every variable is set', () => {
    const env = Object.fromEntries(REQUIRED_PRODUCTION_ENV.map((name) => [name, 'value']))
    expect(checkProductionEnv(env)).toEqual([])
  })

  it('reports missing and empty variables', () => {
    const env = Object.fromEntries(REQUIRED_PRODUCTION_ENV.map((name) => [name, 'value']))
    expect(
      checkProductionEnv({ ...env, NEXT_PUBLIC_SENTRY_DSN: '', SENTRY_AUTH_TOKEN: undefined }),
    ).toEqual([
      { rule: 'production-env', message: 'NEXT_PUBLIC_SENTRY_DSN is not set' },
      { rule: 'production-env', message: 'SENTRY_AUTH_TOKEN is not set' },
    ])
  })
})

describe('checkLaunchBlockingDebt', () => {
  it('passes when no row is tagged', () => {
    expect(checkLaunchBlockingDebt('| 1 | **Thing** | why | risk | fix | M2 |')).toEqual([])
  })

  it('reports tagged rows by number', () => {
    expect(
      checkLaunchBlockingDebt('| 6 | [blocks launch] **No CSP yet** | why | risk | fix | M6 |'),
    ).toEqual([{ rule: 'tech-debt', message: '#6 blocks launch: No CSP yet' }])
  })
})

describe('checkNoWebpackConfig', () => {
  it('passes on a Turbopack config', () => {
    expect(checkNoWebpackConfig('const nextConfig = { turbopack: { rules: {} } }')).toEqual([])
  })

  it('reports a webpack key or function', () => {
    expect(checkNoWebpackConfig('const nextConfig = { webpack: (config) => config }')).toHaveLength(
      1,
    )
    expect(checkNoWebpackConfig('webpack(config) { return config }')).toHaveLength(1)
  })
})
