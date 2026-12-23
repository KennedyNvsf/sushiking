import { type Browser, expect, type Page, test } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

import type { Database } from '../../src/lib/supabase/database.types'

import { STAFF } from './setup'

/**
 * Ticket #19: the demo, end to end, on local Supabase (see playwright.journey.config.ts).
 * A guest books online → it appears live in Sala's Reservas → Chegou → Desfazer; the guest's
 * cancel link frees the slot; Gerente marks a late booking Não veio and undoes it; a contact
 * message reaches Gerente's Mensagens and is archived.
 */
test.describe.configure({ mode: 'serial' })

const GUEST = { name: 'Joana Teste', phone: '912 345 678' }

const password = () => {
  const value = process.env.JOURNEY_STAFF_PASSWORD
  if (!value) throw new Error('setup.ts did not run')
  return value
}

const service = () =>
  createClient<Database>(
    process.env.JOURNEY_SUPABASE_URL ?? '',
    process.env.JOURNEY_SERVICE_KEY ?? '',
    {
      auth: { persistSession: false },
    },
  )

async function staffPage(browser: Browser, email: string, path = '/staff/reservas'): Promise<Page> {
  const page = await (
    await browser.newContext({ viewport: { width: 1440, height: 900 } })
  ).newPage()
  await page.goto(`/staff/entrar?next=${encodeURIComponent(path)}`)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Palavra-passe').fill(password())
  await page.getByRole('button', { name: 'Entrar' }).click()
  // The first render of a staff page on a fresh server can take a while.
  await expect(page).toHaveURL(new RegExp(`${path}$`), { timeout: 30_000 })
  return page
}

async function tablesLeft(arrivalAt: string, party: number): Promise<number> {
  const { data, error } = await service()
    .from('slot_availability')
    .select('tables_left')
    .eq('arrival_at', arrivalAt)
    .eq('party_size', party)
    .single()
  if (error) throw error
  return data.tables_left
}

test('the app under test points at local Supabase, never the demo', async ({ request }) => {
  const response = await request.get('/')
  const csp = response.headers()['content-security-policy'] ?? ''
  expect(csp).toContain('http://127.0.0.1:54321')
  expect(csp).not.toContain('supabase.co')
})

test('book online, see it live in Reservas, Chegou and Desfazer, then cancel by link', async ({
  browser,
  page,
}) => {
  test.skip(
    Number(
      new Intl.DateTimeFormat('en-GB', {
        hour: 'numeric',
        hourCycle: 'h23',
        timeZone: 'Europe/Lisbon',
      }).format(new Date()),
    ) >= 23,
    'No arrival slots left today after 23:00 Lisbon',
  )

  // Sala keeps Reservas open the whole time: the booking must arrive without a reload.
  const sala = await staffPage(browser, STAFF.sala)

  // The guest books the first free time for 2.
  await page.goto('/reservar')
  // The arrival slots (not the service toggle, whose buttons are radios too).
  const slot = page.locator('input[type=radio][name=arrival]:not([disabled])').first()
  const arrivalAt = await slot.getAttribute('value')
  expect(arrivalAt).toBeTruthy()
  await slot.check({ force: true })
  const before = await tablesLeft(new Date(arrivalAt ?? '').toISOString(), 2)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByLabel('Nome').fill(GUEST.name)
  await page.getByLabel('Telemóvel').fill(GUEST.phone)
  await page.getByText(/Aceito que o Sushi King use estes dados/).click()
  await page.getByRole('button', { name: 'Confirmar reserva' }).click()
  await expect(page.getByText('Mesa reservada.').first()).toBeVisible({ timeout: 15_000 })
  expect(await tablesLeft(new Date(arrivalAt ?? '').toISOString(), 2)).toBe(before - 1)

  // Live in Sala's list, then Chegou → Sentada → Desfazer.
  const row = sala.getByRole('row').filter({ hasText: GUEST.name.split(' ')[0] ?? GUEST.name })
  await expect(row).toBeVisible({ timeout: 10_000 })
  await row.getByRole('button', { name: /^Chegou: / }).click()
  await expect(row.getByText('Sentada', { exact: true })).toBeVisible()
  await row.getByRole('button', { name: /^Desfazer: / }).click()
  await expect(row.getByRole('button', { name: /^Chegou: / })).toBeVisible()

  // The cancel link from the confirmation frees the table again.
  await page.getByRole('link', { name: 'Gerir ou cancelar reserva' }).first().click()
  await page.getByRole('button', { name: 'Cancelar reserva' }).click()
  await expect(page.getByText('Reserva cancelada. Obrigado por avisar.')).toBeVisible()
  await expect.poll(() => tablesLeft(new Date(arrivalAt ?? '').toISOString(), 2)).toBe(before)
  await expect(row.getByText('Cancelada', { exact: true })).toBeVisible({ timeout: 10_000 })
})

test('Gerente marks a late booking Não veio and undoes it', async ({ browser }) => {
  const gerente = await staffPage(browser, STAFF.gerente)
  const row = gerente.getByRole('row').filter({ hasText: 'Teste Atrasado' })
  await expect(row.getByText('Atrasada', { exact: true })).toBeVisible()
  await row.getByRole('button', { name: /^Não veio: / }).click()
  await expect(row.getByText('Não veio', { exact: true })).toBeVisible()
  await row.getByRole('button', { name: /^Desfazer: / }).click()
  await expect(row.getByText('Atrasada', { exact: true })).toBeVisible()
})

test('Sala does not see Não veio, nor Mensagens', async ({ browser }) => {
  const sala = await staffPage(browser, STAFF.sala)
  const row = sala.getByRole('row').filter({ hasText: 'Teste Atrasado' })
  await expect(row.getByRole('button', { name: /^Chegou: / })).toBeVisible()
  await expect(row.getByRole('button', { name: /^Não veio: / })).toHaveCount(0)
  await expect(sala.getByRole('link', { name: 'Mensagens' })).toHaveCount(0)
  // notFound() inside the streamed Suspense boundary: the status is already 200, the page is the 404.
  await sala.goto('/staff/mensagens')
  await expect(sala.getByText('This page could not be found.')).toBeVisible()
  await expect(sala.getByRole('heading', { name: 'Mensagens', level: 1 })).toHaveCount(0)
})

test('a contact message reaches Gerente’s Mensagens and is archived', async ({ browser, page }) => {
  await page.goto('/contactos')
  const form = page
    .locator('form')
    .filter({ has: page.getByRole('button', { name: 'Enviar mensagem' }) })
  await page.getByText('Evento', { exact: true }).click()
  await form.getByLabel('Nome').fill('Rui Teste')
  await form.getByLabel('Telemóvel').fill('933 222 111')
  await form.getByLabel('Mensagem').fill('Jantar de empresa para 14 pessoas, journey #19.')
  await form.getByText(/Aceito que o Sushi King guarde estes dados/).click()
  await form.getByRole('button', { name: 'Enviar mensagem' }).click()
  await expect(page.getByText('Mensagem enviada.')).toBeVisible({ timeout: 15_000 })

  const gerente = await staffPage(browser, STAFF.gerente, '/staff/mensagens')
  const message = gerente.getByRole('article', { name: 'Rui Teste' })
  await expect(message).toContainText('journey #19')
  await message.getByRole('button', { name: 'Arquivar: mensagem de Rui Teste' }).click()
  await expect(gerente.getByRole('article', { name: 'Rui Teste' })).toHaveCount(0)
  await gerente.getByRole('link', { name: /^Arquivadas/ }).click()
  await expect(gerente.getByRole('article', { name: 'Rui Teste' })).toBeVisible()
})
