import { expect, test } from '@playwright/test'

/**
 * Staff Reservas (#17) against the /dev/staff-reservas showcase: sample bookings, Realtime off,
 * actions change a local copy. Nothing is written to any database. The signed-in page and its
 * live updates are covered by #19's journey on a test project.
 */
test.describe('laptop', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('lists the service with statuses, and the phone panel beside it', async ({ page }) => {
    await page.goto('/dev/staff-reservas')
    await expect(page.getByRole('heading', { level: 1, name: /^Hoje · / })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Estado' })).toBeVisible()
    await expect(page.getByText('Sentada', { exact: true })).toBeVisible()
    await expect(page.getByText('Não veio', { exact: true }).first()).toBeVisible()
    await expect(
      page.getByRole('heading', { level: 2, name: 'Nova reserva por telefone' }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: '+ Telefone' })).toBeHidden()
  })

  test('Chegou seats the guest and Desfazer brings the booking back, by keyboard', async ({
    page,
  }) => {
    await page.goto('/dev/staff-reservas')
    const chegou = page.getByRole('button', { name: /^Chegou: Rui C\./ })
    await chegou.focus()
    await page.keyboard.press('Enter')
    const undo = page.getByRole('button', { name: /^Desfazer: Rui C\./ })
    await expect(undo).toBeVisible()
    await undo.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: /^Chegou: Rui C\./ })).toBeVisible()
  })

  test('the phone form takes groups beyond the online limit, up to 20', async ({ page }) => {
    await page.goto('/dev/staff-reservas')
    const panel = page.getByRole('complementary', { name: 'Nova reserva por telefone' })
    await expect(panel.getByRole('spinbutton', { name: 'Pessoas' })).toBeVisible()
    await panel.getByRole('button', { name: 'Mais uma pessoa' }).click()
    await expect(panel.getByRole('spinbutton', { name: 'Pessoas' })).toHaveAttribute(
      'aria-valuemax',
      '20',
    )
  })
})

test.describe('tablet', () => {
  test.use({ viewport: { width: 1024, height: 768 } })

  test('+ Telefone opens the phone form in a dialog', async ({ page }) => {
    await page.goto('/dev/staff-reservas')
    await page.getByRole('button', { name: '+ Telefone' }).click()
    const dialog = page.getByRole('dialog', { name: 'Nova reserva por telefone' })
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
})
