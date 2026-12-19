import { expect, test } from '@playwright/test'

/**
 * /contactos (ticket #11): the form validates in the browser with errors that pair an icon with
 * text, and every field has a visible label. Storing a message is covered by pgTAP
 * (supabase/tests/database/020_contact_messages.test.sql); e2e never writes to the demo project.
 */
test.use({ viewport: { width: 1440, height: 900 } })

test('an empty submit shows each required error and focuses the first field', async ({ page }) => {
  await page.goto('/contactos')
  const form = page.locator('form')
  await form.getByRole('button', { name: 'Enviar mensagem' }).click()

  await expect(page.getByText('Escreva o seu nome.')).toBeVisible()
  await expect(page.getByText(/Escreva um telemóvel válido/)).toBeVisible()
  await expect(page.getByText(/Escreva a mensagem/)).toBeVisible()
  await expect(page.getByText(/precisamos do seu consentimento/)).toBeVisible()

  const name = page.getByLabel('Nome')
  await expect(name).toBeFocused()
  await expect(name).toHaveAttribute('aria-invalid', 'true')
  await expect(name).toHaveAttribute('aria-describedby', 'contact-name-error')
  // Errors pair an icon with the text, never colour alone.
  await expect(page.locator('#contact-name-error svg')).toHaveCount(1)
})

test('the subject chips are a radio group and the honeypot is out of reach', async ({ page }) => {
  await page.goto('/contactos')
  await expect(page.getByRole('radio', { name: 'Grupo (+4 pessoas)' })).toBeChecked()
  await page.getByText('Evento', { exact: true }).click()
  await expect(page.getByRole('radio', { name: 'Evento' })).toBeChecked()
  await expect(page.locator('#contact-website')).toHaveAttribute('tabindex', '-1')
})

test('a phone number in any common form passes validation', async ({ page }) => {
  await page.goto('/contactos')
  const phone = page.getByLabel('Telemóvel')
  await phone.fill('912 345 678')
  await phone.blur()
  await expect(page.locator('#contact-phone-error')).toHaveCount(0)
  await phone.fill('123')
  await phone.blur()
  await expect(page.locator('#contact-phone-error')).toBeVisible()
})
