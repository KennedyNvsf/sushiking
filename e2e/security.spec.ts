import { expect, test } from '@playwright/test'

import { routes } from './harness/routes'

/**
 * Security headers and Content-Security-Policy (ticket #23): every registered route sends the
 * policy, and loading the page (including hydration and fonts) triggers no CSP violation.
 */
for (const route of routes) {
  test(`${route.name} (${route.path}) sends the CSP and violates nothing`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'one engine is enough for headers and CSP reports')
    const violations: string[] = []
    page.on('console', (message) => {
      if (
        message.type() === 'error' &&
        /Content Security Policy|Content-Security-Policy/i.test(message.text())
      ) {
        violations.push(message.text())
      }
    })

    const response = await page.goto(route.path)
    const headers = response?.headers() ?? {}
    expect(headers['content-security-policy']).toContain("default-src 'self'")
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
    expect(headers['strict-transport-security']).toBeTruthy()
    expect(headers['x-powered-by']).toBeUndefined()

    await page.waitForLoadState('load')
    expect(violations, violations.join('\n')).toEqual([])
  })
}
