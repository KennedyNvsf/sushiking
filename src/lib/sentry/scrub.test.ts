import type { ErrorEvent } from '@sentry/nextjs'
import { describe, expect, it } from 'vitest'

import { redactText, scrubBreadcrumb, scrubEvent, scrubUrl } from './scrub'

describe('redactText', () => {
  it('removes emails', () => {
    expect(redactText('Falhou para ana.silva@example.pt ao reservar')).toBe(
      'Falhou para [email] ao reservar',
    )
  })

  it('removes Portuguese and international phone numbers', () => {
    expect(redactText('tel +351 912 345 678 ou 912345678 ou 252 217 286')).toBe(
      'tel [phone] ou [phone] ou [phone]',
    )
  })

  it('keeps short numbers such as times, prices and party sizes', () => {
    expect(redactText('Mesa 7, 4 pessoas às 20:30, 17,90 €')).toBe(
      'Mesa 7, 4 pessoas às 20:30, 17,90 €',
    )
  })
})

describe('scrubUrl', () => {
  it('drops query string and hash (manage tokens, search terms)', () => {
    expect(scrubUrl('https://sushiking.pt/reservar/cancelar?token=abc123#x')).toBe(
      'https://sushiking.pt/reservar/cancelar',
    )
  })

  it('hides the QR token in /mesa paths', () => {
    expect(scrubUrl('https://sushiking.pt/mesa/Zx9_k2LmQp7/rondas')).toBe(
      'https://sushiking.pt/mesa/[token]/rondas',
    )
    expect(scrubUrl('/mesa/Zx9_k2LmQp7')).toBe('/mesa/[token]')
  })
})

describe('scrubBreadcrumb', () => {
  it('drops console breadcrumbs', () => {
    expect(scrubBreadcrumb({ category: 'console', message: 'booking { name: "Ana" }' })).toBeNull()
  })

  it('scrubs navigation and fetch URLs and redacts messages', () => {
    expect(
      scrubBreadcrumb({
        category: 'navigation',
        data: { from: '/mesa/secret-token', to: '/reservar?nome=Ana' },
      }),
    ).toEqual({ category: 'navigation', data: { from: '/mesa/[token]', to: '/reservar' } })

    expect(
      scrubBreadcrumb({
        category: 'fetch',
        message: 'ana@example.pt',
        data: { url: '/api/x?phone=912345678', status_code: 500 },
      }),
    ).toEqual({ category: 'fetch', message: '[email]', data: { url: '/api/x', status_code: 500 } })
  })
})

describe('scrubEvent', () => {
  const event: ErrorEvent = {
    type: undefined,
    message: 'Reserva falhou para 912 345 678',
    user: { id: '1', email: 'ana@example.pt', ip_address: '1.2.3.4' },
    extra: { form: { nome: 'Ana', telemovel: '912345678' } },
    server_name: 'host-1',
    transaction: '/mesa/Zx9_k2LmQp7',
    request: {
      url: 'https://sushiking.pt/mesa/Zx9_k2LmQp7?x=1',
      method: 'POST',
      data: { nome: 'Ana', telemovel: '912345678' },
      cookies: { session: 'abc' },
      headers: { 'user-agent': 'x', cookie: 'session=abc' },
      query_string: 'x=1',
    },
    exception: { values: [{ type: 'Error', value: 'Telefone inválido: +351 912 345 678' }] },
    breadcrumbs: [
      { category: 'console', message: 'debug Ana 912345678' },
      { category: 'ui.click', message: 'button.primary' },
    ],
    tags: { url: 'https://sushiking.pt/mesa/abc?y=2', area: 'reservar' },
  }

  const scrubbed = scrubEvent(event)

  it('removes user, extra data and the server name', () => {
    expect(scrubbed.user).toBeUndefined()
    expect(scrubbed.extra).toBeUndefined()
    expect(scrubbed.server_name).toBeUndefined()
  })

  it('keeps only the method and a scrubbed URL of the request', () => {
    expect(scrubbed.request).toEqual({ method: 'POST', url: 'https://sushiking.pt/mesa/[token]' })
  })

  it('redacts the message, exception values, transaction and tags', () => {
    expect(scrubbed.message).toBe('Reserva falhou para [phone]')
    expect(scrubbed.exception?.values?.[0]?.value).toBe('Telefone inválido: [phone]')
    expect(scrubbed.transaction).toBe('/mesa/[token]')
    expect(scrubbed.tags).toEqual({ url: 'https://sushiking.pt/mesa/[token]', area: 'reservar' })
  })

  it('drops console breadcrumbs and keeps the rest', () => {
    expect(scrubbed.breadcrumbs).toEqual([{ category: 'ui.click', message: 'button.primary' }])
  })

  it('does not mutate the original event', () => {
    expect(event.user?.email).toBe('ana@example.pt')
  })
})
