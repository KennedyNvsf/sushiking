import { expect, test } from '@playwright/test'

import {
  checkAxe,
  checkKeyboardFocus,
  checkLang,
  checkNoHorizontalOverflow,
  checkReducedMotion,
  checkSingleH1,
} from './harness/checks'
import { routes } from './harness/routes'
import { viewports } from './harness/viewports'

/**
 * The shared page harness: every registered route, at every Figma breakpoint, in every project
 * (chromium, chromium with reduced motion, and WebKit locally).
 */
for (const viewport of viewports) {
  test.describe(viewport.name, () => {
    test.use({
      viewport: { width: viewport.width, height: viewport.height },
      hasTouch: viewport.hasTouch,
    })

    for (const route of routes) {
      test(`${route.name} (${route.path}) meets the page checks`, async ({
        page,
        browserName,
      }, testInfo) => {
        const response = await page.goto(route.path)
        expect(response?.status(), `HTTP status for ${route.path}`).toBe(200)

        const problems = [
          ...(await checkLang(page)),
          ...(await checkSingleH1(page)),
          ...(await checkNoHorizontalOverflow(page)),
          ...(await checkAxe(page)),
        ]

        // WebKit, like Safari, skips links on Tab by default, so the walk is chromium-only.
        if (browserName === 'chromium') problems.push(...(await checkKeyboardFocus(page)))

        if (testInfo.project.use.reducedMotion === 'reduce') {
          problems.push(...(await checkReducedMotion(page)))
        }

        expect(problems, `${route.path} at ${viewport.name}:\n${problems.join('\n')}`).toEqual([])
      })
    }
  })
}
