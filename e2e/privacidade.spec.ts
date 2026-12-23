import { expect, test } from '@playwright/test'

/** Privacidade (#54): reachable from the footer, linked from both consent boxes, with the facts. */
test('the footer links to Privacidade and to the Livro de Reclamações', async ({ page }) => {
  await page.goto('/')
  const footer = page.locator('footer')
  await expect(footer.getByRole('link', { name: 'Privacidade' })).toHaveAttribute(
    'href',
    '/privacidade',
  )
  await expect(footer.getByRole('link', { name: /Livro de reclamações/ })).toHaveAttribute(
    'href',
    'https://www.livroreclamacoes.pt/',
  )
  await footer.getByRole('link', { name: 'Privacidade' }).click()
  await expect(page).toHaveURL(/\/privacidade$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Os seus dados, explicados.')
})

test('states the retention the database enforces', async ({ page }) => {
  await page.goto('/privacidade')
  await expect(page.getByText(/apagados 2 dias depois da data da reserva/)).toBeVisible()
  await expect(page.getByText('A mensagem é apagada 30 dias depois de chegar.')).toBeVisible()
  await expect(page.getByRole('link', { name: /cnpd\.pt/ })).toHaveAttribute(
    'href',
    'https://www.cnpd.pt/',
  )
})

test('the contact form links to Privacidade in a new tab', async ({ page }) => {
  await page.goto('/contactos')
  const link = page.getByRole('link', { name: /Como tratamos os seus dados/ })
  await expect(link).toHaveAttribute('href', '/privacidade')
  await expect(link).toHaveAttribute('target', '_blank')
})
