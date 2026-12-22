import { Suspense } from 'react'

import { staff } from '@/content/staff'
import { SignInForm } from '@/features/staff/sign-in-form'

/** Staff login (#16). Not drawn in Figma (tech-debt): the site's inputs and primary button. */
export default function StaffSignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-96 flex-col gap-8">
        <div className="flex flex-col gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size brand mark */}
          <img src="/brand/lockup-emblem.svg" alt="Sushi King" width={35} height={40} />
          <h1 className="font-serif text-mobile-h1 text-fg">{staff.login.title}</h1>
          <p className="text-fg-muted text-body-m">{staff.login.lead}</p>
        </div>
        <Suspense fallback={<div className="h-72" />}>
          <SignInForm
            next={searchParams.then((query) => (typeof query.next === 'string' ? query.next : ''))}
          />
        </Suspense>
      </div>
    </main>
  )
}
