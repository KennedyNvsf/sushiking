import { createServerClient } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'

/**
 * Staff session (#16): refreshes the Supabase session cookie on every /staff request and sends
 * anyone signed out to /staff/entrar (keeping where they were going). Runs only on /staff: the
 * public site never touches auth. Roles are checked in the pages (and enforced by RLS), not here.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return response

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value)
        response = NextResponse.next({ request })
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options)
        }
      },
    },
  })

  // Verifies (and refreshes) the session; must run before any redirect decision.
  const { data } = await supabase.auth.getClaims()
  const signedIn = Boolean(data?.claims)
  const { pathname } = request.nextUrl
  const onLogin = pathname === '/staff/entrar'

  // A redirect carries the cookies the refresh just set, or the new session would be lost.
  const redirectTo = (target: URL) => {
    const redirect = NextResponse.redirect(target)
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie)
    return redirect
  }

  if (!signedIn && !onLogin) {
    const login = request.nextUrl.clone()
    login.pathname = '/staff/entrar'
    login.search = ''
    login.searchParams.set('next', pathname)
    return redirectTo(login)
  }
  if (signedIn && onLogin) {
    const home = request.nextUrl.clone()
    home.pathname = '/staff'
    home.search = ''
    return redirectTo(home)
  }
  return response
}

export const config = {
  matcher: ['/staff', '/staff/:path*'],
}
