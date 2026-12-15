import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${PORT}`
const isCI = Boolean(process.env.CI)

/**
 * E2E runs against a production build. `e2e/pages.spec.ts` is the shared page harness
 * (docs/guides/testing.md); `e2e/harness.selftest.spec.ts` proves its checks fail when they should.
 * WebKit runs locally only (CLAUDE.md, CI).
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  // WebKit on Windows runs about twice as slow as chromium; 60 s leaves headroom on every engine.
  timeout: 60_000,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    // Recording a trace for every test roughly doubled run time; record only when retrying (CI).
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'chromium-reduced-motion',
      use: { ...devices['Desktop Chrome'], reducedMotion: 'reduce' },
      testIgnore: /selftest/,
    },
    ...(isCI
      ? []
      : [{ name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: /selftest/ }]),
  ],
  ...(process.env.PLAYWRIGHT_BASE_URL
    ? {}
    : {
        webServer: {
          command: `pnpm build && pnpm start --port ${PORT}`,
          url: baseURL,
          reuseExistingServer: !isCI,
          timeout: 240_000,
        },
      }),
})
