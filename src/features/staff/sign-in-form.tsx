'use client'

import { X } from 'lucide-react'
import { use, useActionState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { staff } from '@/content/staff'

import { signIn } from './actions'

/** The login form (#16): a Server Action, the button blocks repeat presses, one error message. */
const t = staff.login

export function SignInForm({ next }: { next: Promise<string> }) {
  const target = use(next)
  const [state, action, pending] = useActionState(signIn, null)
  const message = state ? t[state.error] : null

  return (
    <form action={action} className="flex flex-col gap-6">
      <input type="hidden" name="next" value={target} />
      <Input
        id="staff-email"
        name="email"
        type="email"
        label={t.email}
        autoComplete="username"
        required
      />
      <Input
        id="staff-password"
        name="password"
        type="password"
        label={t.password}
        autoComplete="current-password"
        required
      />
      {message && (
        <p role="alert" className="flex items-center gap-1.5 text-status-full text-body-s">
          <X aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
          {message}
        </p>
      )}
      <Button type="submit" loading={pending} className="w-full">
        {t.submit}
      </Button>
    </form>
  )
}
