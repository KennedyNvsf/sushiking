import { expect, test } from '@playwright/test'

import {
  checkAxe,
  checkKeyboardFocus,
  checkLang,
  checkNoHorizontalOverflow,
  checkReducedMotion,
  checkSingleH1,
} from './harness/checks'

/**
 * Proves the checks catch what they claim to: each one runs against a deliberately broken page
 * and must report a problem that names the cause. Runs on in-memory HTML, no server needed.
 */
test.use({ viewport: { width: 390, height: 844 } })

const broken = `<!doctype html>
<html lang="en">
  <head><title>Broken</title>
  <style>
    :focus { outline: none; }
    #bar { position: fixed; bottom: 0; left: 0; right: 0; height: 120px; background: #fff; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .spinner { animation: spin 2s linear infinite; width: 10px; height: 10px; }
  </style></head>
  <body>
    <main>
      <h1>First</h1>
      <h1>Second</h1>
      <div id="too-wide" style="width: 600px; height: 10px"></div>
      <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="1" height="1">
      <div class="spinner"></div>
      <div style="height: 2000px"></div>
      <a href="#a" style="position: absolute; bottom: 40px; left: 20px">Hidden link</a>
    </main>
    <div id="bar">Reserve bar</div>
  </body>
</html>`

const healthy = `<!doctype html>
<html lang="pt-PT">
  <head><title>Ok</title><style>:focus-visible { outline: 3px solid #9c7243; }</style></head>
  <body><main><h1>Sushi King</h1><a href="#x">Reservar mesa</a></main></body>
</html>`

test.describe('harness self-test: broken page', () => {
  test.beforeEach(async ({ page }) => {
    await page.setContent(broken)
  })

  test('reports the wrong language', async ({ page }) => {
    expect(await checkLang(page)).toEqual(['<html lang> is "en", expected "pt-PT"'])
  })

  test('reports two H1s by name', async ({ page }) => {
    expect(await checkSingleH1(page)).toEqual([
      'Expected exactly one H1, found 2: "First", "Second"',
    ])
  })

  test('reports horizontal overflow and the element causing it', async ({ page }) => {
    const [problem] = await checkNoHorizontalOverflow(page)
    expect(problem).toMatch(/page is \d+px wide in a 390px viewport/)
    expect(problem).toContain('<div#too-wide>')
  })

  test('reports axe violations with their rule id', async ({ page }) => {
    const problems = await checkAxe(page)
    expect(problems.some((p) => p.startsWith('axe image-alt'))).toBe(true)
  })

  test('reports a missing focus ring and focus hidden under a fixed bar', async ({ page }) => {
    const problems = await checkKeyboardFocus(page)
    expect(problems).toContain('No visible focus indicator on <a> "Hidden link"')
    expect(problems).toContain('Focused <a> "Hidden link" is hidden under <div>')
  })

  test('reports animations still running with reduced motion', async ({ page }) => {
    expect(await checkReducedMotion(page)).toEqual([
      'Still animating with reduced motion: spin on <div>',
    ])
  })
})

test('harness self-test: a healthy page passes every check', async ({ page }) => {
  await page.setContent(healthy)
  expect([
    ...(await checkLang(page)),
    ...(await checkSingleH1(page)),
    ...(await checkNoHorizontalOverflow(page)),
    ...(await checkAxe(page)),
    ...(await checkKeyboardFocus(page)),
    ...(await checkReducedMotion(page)),
  ]).toEqual([])
})
