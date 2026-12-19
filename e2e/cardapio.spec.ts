import { expect, type Page, test } from '@playwright/test'

/**
 * /cardapio (ticket #7): one category per view, the hash in the URL with back/forward, scroll
 * paging on desktop, and the dish dialog (label, Esc, focus back to the row). Reads the demo menu.
 */
const heading = (page: Page) => page.locator('#cardapio-category h2')

test.describe('phones: chips', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('a chip opens its category, the hash follows, back and forward step through', async ({
    page,
  }) => {
    await page.goto('/cardapio')
    await expect(heading(page)).toContainText('Entradas')
    await page.getByRole('link', { name: 'Temaki', exact: true }).click()
    await expect(heading(page)).toContainText('Temaki')
    await expect(page).toHaveURL(/#temaki$/)
    await page.goBack()
    await expect(heading(page)).toContainText('Entradas')
    await page.goForward()
    await expect(heading(page)).toContainText('Temaki')
  })

  test('a shared link opens on its category', async ({ page }) => {
    await page.goto('/cardapio#bebidas')
    await expect(heading(page)).toContainText('Bebidas')
  })
})

test.describe('tablets', () => {
  test.use({ viewport: { width: 834, height: 1112 }, hasTouch: true })

  test('the category photo is hidden on tablets only (lead, 19 Dec)', async ({ page }) => {
    await page.goto('/cardapio')
    await expect(heading(page)).toContainText('Entradas')
    await expect(page.locator('#cardapio-category img')).toBeHidden()
  })
})

test.describe('desktop: pinned stage', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('scrolling pages through the categories, and the header turns dark at Sobremesas', async ({
    page,
  }) => {
    await page.goto('/cardapio')
    // Wait for the stage to hydrate and pin (it then gets its scroll length).
    await page.waitForFunction(() => {
      const section = document.querySelector('#cardapio-title')?.closest('section')
      return (section?.offsetHeight ?? 0) > window.innerHeight * 2
    })
    await expect(heading(page)).toContainText('Entradas')
    // One step (70 % of the viewport) past the point where the stage pins under the header.
    const step = await page.evaluate(() => {
      const track = document.querySelector('#cardapio-title')?.closest('section')
      return Math.round((track?.getBoundingClientRect().top ?? 0) + window.innerHeight * 0.85)
    })
    // Paging reads the scroll position (wheel, trackpad, keys or scrollbar alike).
    await page.evaluate((top) => {
      window.scrollBy(0, top)
    }, step)
    await expect(heading(page)).toContainText('Sushi & Sashimi')
    await expect(page).toHaveURL(/#sushi-sashimi$/)
    await page
      .getByRole('link', { name: /Sobremesas/ })
      .first()
      .click()
    await expect(heading(page)).toContainText('Sobremesas')
    await expect(page.locator('[data-site-header]')).toHaveAttribute('data-section', 'dark')
  })

  test('the dish dialog is labelled by the dish, closes on Esc and returns focus', async ({
    page,
  }) => {
    await page.goto('/cardapio#sushi-sashimi')
    const row = page.locator('#cardapio-category').getByRole('button', { name: /Nigiri braseado/ })
    // Open from the keyboard: an automatic scroll-into-view would page the pinned stage.
    await row.evaluate((element) => {
      element.focus({ preventScroll: true })
    })
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Nigiri braseado' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: /Seguinte/ }).click()
    await expect(page.getByRole('dialog', { name: 'Uramaki aburi teriyaki' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(row).toBeFocused()
  })
})
