/**
 * Every page the harness checks. Add a route here in the PR that creates the page
 * (CLAUDE.md, Definition of done: "new pages added to the shared test harness").
 */
export type HarnessRoute = {
  /** Path relative to the base URL. */
  path: string
  /** Human name used in test titles. */
  name: string
}

export const routes = [{ path: '/', name: 'Home' }] as const satisfies readonly HarnessRoute[]
