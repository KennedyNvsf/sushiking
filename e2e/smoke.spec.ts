import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('home renders one H1, in Portuguese, with no axe violations', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT')
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
    .analyze()
  expect(results.violations).toEqual([])
})
