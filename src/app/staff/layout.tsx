import type { Metadata } from 'next'

import { staff } from '@/content/staff'

export const metadata: Metadata = {
  title: staff.meta.title,
  robots: { index: false, follow: false },
}

/** The staff app (#16): its own shell, no site header or footer, no motion (CLAUDE.md). */
export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>
}
