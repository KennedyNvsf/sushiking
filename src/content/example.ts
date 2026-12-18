/**
 * Wrap copy or values that are examples until Sushi King sends the real ones (CLAUDE.md, Content):
 * dish names, extra prices, phone, closing days, last arrivals. It returns the value unchanged;
 * `pnpm check:release` lists every remaining use so nothing example-only ships at launch.
 */
export function example<T>(value: T): T {
  return value
}
