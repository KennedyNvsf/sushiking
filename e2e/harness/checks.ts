import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'

/**
 * Page checks shared by every route. Each returns a list of human-readable problems
 * (empty = pass), so failures name what broke and where, and the self-test can assert on them.
 */

export const LANG = 'pt-PT'
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
/** How many Tab presses the focus check walks through. */
const MAX_TAB_STOPS = 40

export async function checkLang(page: Page): Promise<string[]> {
  const lang = await page.locator('html').getAttribute('lang')
  return lang === LANG ? [] : [`<html lang> is "${lang ?? 'missing'}", expected "${LANG}"`]
}

export async function checkSingleH1(page: Page): Promise<string[]> {
  const headings = page.getByRole('heading', { level: 1 })
  const texts = (await headings.allInnerTexts()).map((text) => text.trim())
  if (texts.length === 1) return []
  if (texts.length === 0) return ['Expected exactly one H1, found none']
  return [
    `Expected exactly one H1, found ${texts.length}: ${texts.map((t) => `"${t}"`).join(', ')}`,
  ]
}

export async function checkNoHorizontalOverflow(page: Page): Promise<string[]> {
  const result = await page.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth
    const scrollWidth = document.documentElement.scrollWidth
    if (scrollWidth <= viewportWidth) return null

    const offenders: string[] = []
    for (const element of Array.from(document.body.querySelectorAll('*'))) {
      const rect = element.getBoundingClientRect()
      if (rect.width > 0 && rect.right > viewportWidth + 1) {
        const id = element.id ? `#${element.id}` : ''
        const className =
          typeof element.className === 'string' && element.className.trim()
            ? `.${element.className.trim().split(/\s+/).slice(0, 3).join('.')}`
            : ''
        offenders.push(
          `<${element.tagName.toLowerCase()}${id}${className}> right edge ${Math.round(rect.right)}px`,
        )
        if (offenders.length === 5) break
      }
    }
    return { viewportWidth, scrollWidth, offenders }
  })

  if (!result) return []
  return [
    `Horizontal overflow: page is ${result.scrollWidth}px wide in a ${result.viewportWidth}px viewport` +
      (result.offenders.length ? `. Widest elements: ${result.offenders.join('; ')}` : ''),
  ]
}

const SITE_HEADER = 'body > div > header'

/**
 * Over a hero band the fixed site header is transparent with light text (data-section="dark").
 * axe cannot judge that state: on long pages it places fixed elements at the wrong height and
 * measures them against a section further down. So in that state the header is left out of axe
 * and the rule axe would check is asserted directly: a dark band must be behind it. In its solid
 * state (every other page, and Home after scrolling) the header goes through axe like the rest.
 */
async function checkHeaderOverDarkBand(
  page: Page,
): Promise<{ overHero: boolean; problems: string[] }> {
  const state = await page.evaluate((selector) => {
    const header = document.querySelector<HTMLElement>(selector)
    if (header?.dataset.section !== 'dark') return { overHero: false, darkBehind: true }
    const rect = header.getBoundingClientRect()
    const behind = document
      .elementsFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
      .filter((element) => !header.contains(element))
    return {
      overHero: true,
      darkBehind: behind.some((element) => element.closest('[data-section="dark"]')),
    }
  }, SITE_HEADER)
  return {
    overHero: state.overHero,
    problems: state.darkBehind
      ? []
      : ['Header shows its over-the-hero (light) colours but no dark band is behind it'],
  }
}

/**
 * axe audits the settled page. Pages reveal content as it scrolls in (fades, slides), and axe
 * scrolls while it works, so it would measure text half-way through a fade. Before the scan every
 * reveal is shown, transitions are switched off and finite animations (the hero's load stagger) are
 * let finish. The override is removed afterwards, so later checks (reduced motion) see the real CSS.
 */
async function settleMotion(page: Page) {
  const style = await page.addStyleTag({
    content:
      '*, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important; }',
  })
  await page.evaluate(async () => {
    for (const section of Array.from(document.querySelectorAll('[data-reveal]'))) {
      section.setAttribute('data-revealed', '')
    }
    const finite = document.getAnimations().filter((animation) => {
      const end = animation.effect?.getComputedTiming().endTime
      return animation.playState === 'running' && typeof end === 'number' && Number.isFinite(end)
    })
    await Promise.race([
      Promise.all(finite.map((animation) => animation.finished.catch(() => undefined))),
      new Promise((resolve) => setTimeout(resolve, 6000)),
    ])
  })
  return async () => {
    await style.evaluate((element) => {
      element.parentNode?.removeChild(element)
    })
  }
}

export async function checkAxe(page: Page): Promise<string[]> {
  const restore = await settleMotion(page)
  const header = await checkHeaderOverDarkBand(page)
  const builder = new AxeBuilder({ page }).withTags(AXE_TAGS)
  if (header.overHero) builder.exclude(SITE_HEADER)
  const { violations } = await builder.analyze()
  await restore()
  return [
    ...header.problems,
    ...violations.map((violation) => {
      const targets = violation.nodes
        .slice(0, 3)
        .map((node) => node.target.join(' '))
        .join(', ')
      return `axe ${violation.id} (${violation.impact ?? 'n/a'}): ${violation.help}. ${violation.nodes.length} node(s): ${targets}`
    }),
  ]
}

/**
 * Walks the page with Tab. Every focused element must show a focus indicator (outline or
 * box-shadow) and must not be covered by another layer (a sticky bar, a sheet) at its centre.
 */
export async function checkKeyboardFocus(page: Page): Promise<string[]> {
  const problems: string[] = []
  const seen = new Set<string>()

  await page.evaluate(() => {
    ;(document.activeElement as HTMLElement | null)?.blur()
  })

  for (let stop = 0; stop < MAX_TAB_STOPS; stop += 1) {
    await page.keyboard.press('Tab')
    const state = await page.evaluate(() => {
      const element = document.activeElement
      if (!element || element === document.body) return null

      const label =
        `<${element.tagName.toLowerCase()}> "` +
        ((element.getAttribute('aria-label') ?? (element as HTMLElement).innerText) || '')
          .trim()
          .slice(0, 40) +
        '"'
      const style = getComputedStyle(element)
      const hasOutline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0
      const hasShadow = style.boxShadow !== 'none'

      const rect = element.getBoundingClientRect()
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
      const covered =
        hit !== null && hit !== element && !element.contains(hit) && !hit.contains(element)

      return {
        key: `${label}@${Math.round(rect.left)},${Math.round(rect.top + window.scrollY)}`,
        label,
        visibleIndicator: hasOutline || hasShadow,
        covered,
        coveredBy: covered ? `<${hit.tagName.toLowerCase()}>` : null,
      }
    })

    // Focus left the document (no more focusable elements): the walk is done.
    if (!state) break
    if (seen.has(state.key)) break // wrapped around to the start
    seen.add(state.key)

    if (!state.visibleIndicator) problems.push(`No visible focus indicator on ${state.label}`)
    if (state.covered)
      problems.push(`Focused ${state.label} is hidden under ${state.coveredBy ?? 'another layer'}`)
  }

  return problems
}

/**
 * With prefers-reduced-motion: reduce, nothing should still be animating once the page has
 * settled: tokens.css cuts CSS animations/transitions to 1 ms, Motion uses reducedMotion="user".
 * (rAF loops such as the koi pond are checked in their own tests.)
 */
export async function checkReducedMotion(page: Page): Promise<string[]> {
  const running = await page.evaluate(async () => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return document
      .getAnimations()
      .filter((animation) => animation.playState === 'running')
      .map((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target
        const name =
          animation instanceof CSSAnimation ? animation.animationName : animation.constructor.name
        return `${name} on <${target?.tagName.toLowerCase() ?? '?'}>`
      })
  })
  return running.map((entry) => `Still animating with reduced motion: ${entry}`)
}
