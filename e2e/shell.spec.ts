import { expect, test, type Page } from '@playwright/test'

/**
 * Site shell behaviour (ticket #3). Page-level checks (axe, overflow, focus visibility) run in
 * pages.spec.ts; these cover the interactions. Keyboard tests are chromium-only: WebKit skips
 * links on Tab by default, like Safari.
 */

const desktop = { width: 1440, height: 900 }
const phone = { width: 390, height: 844 }

async function activeElementLabel(page: Page) {
  return page.evaluate(() => {
    const element = document.activeElement
    return element ? `${element.tagName.toLowerCase()}:${element.textContent.trim()}` : 'none'
  })
}

test.describe('desktop navigation', () => {
  test.use({ viewport: desktop })

  test('the skip link is the first tab stop and moves focus to the main content', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Tab order is checked in chromium')
    await page.goto('/')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Saltar para o conteúdo' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(page.locator('main#conteudo')).toBeFocused()
  })

  test('the main navigation is reachable by keyboard, in order', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Tab order is checked in chromium')
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Principal' })
    await expect(nav.getByRole('link')).toHaveText(['Preços', 'Cardápio', 'Reservar', 'Contactos'])

    const stops: string[] = []
    for (let index = 0; index < 7; index += 1) {
      await page.keyboard.press('Tab')
      stops.push(await activeElementLabel(page))
    }
    expect(stops).toEqual([
      'a:Saltar para o conteúdo',
      'a:',
      'a:Preços',
      'a:Cardápio',
      'a:Reservar',
      'a:Contactos',
      'a:Reservar mesa',
    ])
  })
})

test.describe('mobile menu', () => {
  test.use({ viewport: phone, hasTouch: true })

  test('traps focus while open and returns it to the trigger on Escape', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Tab order is checked in chromium')
    await page.goto('/')
    const trigger = page.getByRole('button', { name: 'Menu', exact: true })
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'Menu', exact: true })
    await expect(dialog).toBeVisible()

    for (let index = 0; index < 12; index += 1) {
      await page.keyboard.press('Tab')
      const inside = await dialog.evaluate((element) => element.contains(document.activeElement))
      expect(inside, `focus left the menu after ${index + 1} Tab presses`).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('with reduced motion the menu does not slide', async ({ page }, testInfo) => {
    test.skip(testInfo.project.use.reducedMotion !== 'reduce', 'reduced-motion project only')
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    const transform = await page
      .getByRole('dialog', { name: 'Menu', exact: true })
      .evaluate((element) => getComputedStyle(element).transform)
    expect(transform).toBe('none')
  })

  test('the Fechar button closes the menu', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'one engine is enough')
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page
      .getByRole('dialog', { name: 'Menu', exact: true })
      .getByRole('button', { name: 'Fechar' })
      .click()
    await expect(page.getByRole('dialog', { name: 'Menu', exact: true })).toBeHidden()
  })
})

test.describe('reserve bar and scroll behaviour', () => {
  test.use({ viewport: phone, hasTouch: true })

  test('the reserve bar links to /reservar on phones', async ({ page }) => {
    await page.goto('/')
    const bar = page.getByRole('complementary', { name: 'Reserve a sua mesa' })
    await expect(bar).toBeVisible()
    await expect(bar.getByRole('link', { name: 'Reservar' })).toHaveAttribute('href', '/reservar')
  })

  test('the header hides on scroll down and returns on scroll up', async ({
    page,
    browserName,
  }, testInfo) => {
    test.skip(
      browserName !== 'chromium' || testInfo.project.use.reducedMotion === 'reduce',
      'normal motion, chromium',
    )
    await page.goto('/')
    await page.locator('html[data-shell-ready]').waitFor({ state: 'attached' })
    const header = page.locator('header')
    await page.mouse.wheel(0, 400)
    await expect
      .poll(() => header.evaluate((element) => element.getBoundingClientRect().bottom))
      .toBeLessThanOrEqual(0)
    await page.mouse.wheel(0, -200)
    await expect
      .poll(() => header.evaluate((element) => element.getBoundingClientRect().top))
      .toBe(0)
  })

  test('with reduced motion the header never hides', async ({ page }, testInfo) => {
    test.skip(testInfo.project.use.reducedMotion !== 'reduce', 'reduced-motion project only')
    await page.goto('/')
    await page.locator('html[data-shell-ready]').waitFor({ state: 'attached' })
    await page.mouse.wheel(0, 400)
    await page.waitForTimeout(400)
    expect(
      await page.locator('header').evaluate((element) => element.getBoundingClientRect().top),
    ).toBe(0)
  })
})
