import { redirect } from 'next/navigation'
import { Suspense } from 'react'

import { Button } from '@/components/ui/button'
import { staff } from '@/content/staff'
import { signOut } from '@/features/staff/actions'
import { SECTIONS, getStaffSession } from '@/features/staff/session'
import { StaffTabs } from '@/features/staff/staff-tabs'

/**
 * The signed-in staff shell (#16) · top bar from Figma 137:345: emblem and section, the tabs this
 * role may open, and on the right the role with "Sair" (the service and live indicator on the
 * right of 137:345 belong to Reservas, #17). Signed out → the login; no role → "Sem acesso".
 */
export default function StaffAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="h-17 border-b border-border-subtle bg-surface" />}>
      <Shell>{children}</Shell>
    </Suspense>
  )
}

async function Shell({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession()
  if (session.kind === 'signed_out') redirect('/staff/entrar')

  const signOutButton = (
    <form action={signOut}>
      <Button type="submit" variant="ghost" className="min-h-11">
        {staff.signOut}
      </Button>
    </form>
  )

  if (session.kind === 'no_role') {
    return (
      <main className="flex min-h-dvh items-center justify-center px-6">
        <div className="flex max-w-110 flex-col gap-4">
          <h1 className="font-serif text-mobile-h1 text-fg">{staff.noRole.title}</h1>
          <p className="text-fg-muted text-body-m">{staff.noRole.body}</p>
          <div>{signOutButton}</div>
        </div>
      </main>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle bg-surface px-6 py-4 lg:px-8">
        <StaffTabs sections={SECTIONS[session.role]} />
        <div className="flex items-center gap-4">
          <span className="text-caption text-fg-muted">{staff.roles[session.role]}</span>
          {signOutButton}
        </div>
      </header>
      {children}
    </div>
  )
}
