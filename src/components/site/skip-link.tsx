import { shell } from '@/content/shell'

/** First tab stop on every page: jumps past the header to the main content. */
export function SkipLink() {
  return (
    <a
      href="#conteudo"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-sm focus:bg-canvas focus:px-4 focus:py-3 focus:text-label focus:text-fg"
    >
      {shell.skipLink}
    </a>
  )
}
