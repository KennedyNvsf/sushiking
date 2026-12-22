import { expect, test } from '@playwright/test'

/**
 * Staff app (#16): the guard, the login form and its errors. Signing in for real needs a staff
 * login on the target project (pnpm staff:create), so that path is covered by #19's journey;
 * here nothing is created or written.
 */
test.use({ viewport: { width: 1440, height: 900 } })

test('a signed-out visit to a staff page goes to the login, keeping where it was going', async ({
  page,
}) => {
  await page.goto('/staff/mensagens')
  await expect(page).toHaveURL(/\/staff\/entrar\?next=%2Fstaff%2Fmensagens$/)
  await expect(page.getByRole('heading', { name: 'Entrar', level: 1 })).toBeVisible()
})

test('the login form: labelled fields, and one message for wrong credentials', async ({ page }) => {
  await page.goto('/staff/entrar')
  await expect(page.getByLabel('Email')).toHaveAttribute('autocomplete', 'username')
  await expect(page.getByLabel('Palavra-passe')).toHaveAttribute('type', 'password')

  await page.getByLabel('Email').fill('ninguem@exemplo.pt')
  await page.getByLabel('Palavra-passe').fill('palavra-errada-123')
  await page.getByRole('button', { name: 'Entrar' }).click()
  // Next.js keeps its own (empty) role="alert" route announcer: match the form's message by text.
  await expect(
    page.getByText(/Email ou palavra-passe incorretos|Não foi possível entrar/),
  ).toBeVisible()
  await expect(page).toHaveURL(/\/staff\/entrar/)
})

test('staff pages are not indexed', async ({ page }) => {
  await page.goto('/staff/entrar')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
})
