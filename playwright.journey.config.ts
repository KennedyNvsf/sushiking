import { defineConfig, devices } from '@playwright/test'

import { readLocalSupabase } from './e2e/journey/local-supabase'

/**
 * The #19 demo journey: the real app, built against local Supabase (pnpm db:start, Docker), so
 * it can book, cancel, sign staff in and send a message without touching the demo or production
 * data. Its own port and a fresh build every run: a server left over from a normal build would
 * point at the demo project. Run with `pnpm test:journey`.
 */
const PORT = 3200
const local = readLocalSupabase()

export default defineConfig({
  testDir: './e2e/journey',
  testMatch: /\.journey\.ts$/,
  globalSetup: './e2e/journey/setup.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 600_000,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: local.url,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: local.anonKey,
      NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
      NEXT_PUBLIC_SENTRY_DSN: '',
      SUPABASE_SERVICE_ROLE_KEY: local.serviceKey,
    },
  },
})
