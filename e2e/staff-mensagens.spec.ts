import { expect, test } from '@playwright/test'

/**
 * Staff Mensagens (#52) against the /dev/staff-mensagens showcase: sample messages, no sign-in,
 * archiving saves nothing. Gerente-only access is enforced by RLS (pgTAP 020) and the page's
 * role check; the signed-in page is covered by #19's journey.
 */
test.use({ viewport: { width: 1440, height: 900 } })

test('lists open messages newest first with their details', async ({ page }) => {
  await page.goto('/dev/staff-mensagens')
  await expect(page.getByRole('heading', { level: 1, name: 'Mensagens' })).toBeVisible()
  const names = page.getByRole('article').getByRole('heading', { level: 2 })
  await expect(names).toHaveText(['Ana Silva', 'Rui Costa'])
  const ana = page.getByRole('article', { name: 'Ana Silva' })
  await expect(ana.getByRole('link', { name: '+351 912 345 678' })).toHaveAttribute(
    'href',
    'tel:+351912345678',
  )
  await expect(ana.getByText('14 pessoas', { exact: true })).toBeVisible()
  await expect(ana.getByText(/^Apagada a /)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Por tratar (2)' })).toHaveAttribute(
    'aria-current',
    'page',
  )
})

test('the archived view is a URL, reachable by keyboard', async ({ page }) => {
  await page.goto('/dev/staff-mensagens')
  const archived = page.getByRole('link', { name: 'Arquivadas (1)' })
  await archived.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/vista=arquivadas/)
  await expect(page.getByRole('article', { name: 'Marta Lopes' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Repor: mensagem de Marta Lopes' })).toBeVisible()
})

test('each message has its own archive action', async ({ page }) => {
  await page.goto('/dev/staff-mensagens')
  await expect(page.getByRole('button', { name: /^Arquivar: mensagem de / })).toHaveCount(2)
})
