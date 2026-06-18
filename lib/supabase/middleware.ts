import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import type { User } from "@supabase/supabase-js"

/**
 * Refreshes the Supabase auth session on every matched request and persists
 * updated cookies to the response. Call this from the Next.js proxy/middleware
 * file (see `proxy.ts` at the project root).
 *
 * The `setAll` callback receives both the cookies to set and a set of response
 * headers that Supabase requires (e.g. `Cache-Control: private, no-cache,
 * no-store, must-revalidate`) so CDNs and reverse proxies never cache
 * responses that set auth cookies — otherwise one user's session token could
 * be served to another user.
 *
 * IMPORTANT: Do not run any code between `createServerClient` and
 * `supabase.auth.getUser()`. Doing so can cause hard-to-debug issues where
 * users are randomly logged out.
 *
 * Returns the `NextResponse` to return from the proxy and the authenticated
 * `user` (or `null`) so the proxy can make route-protection decisions.
 */
export async function updateSession(
  request: NextRequest,
): Promise<{ response: NextResponse; user: User | null }> {
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          // Update the request cookies (name/value only — `RequestCookies.set`
          // does not accept options) so downstream route handlers see the
          // refreshed session during this same request.
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value)
          })

          // Rebuild the response so the updated request headers are forwarded
          // to downstream handlers.
          supabaseResponse = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })

          // Set cookies on the response with their full options so the browser
          // receives proper Set-Cookie headers (path / sameSite / secure).
          // Next.js also reads `x-middleware-set-cookie` (populated by these
          // response cookies) and merges it into the request cookies that
          // `cookies()` from `next/headers` exposes to Server Components.
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options)
          })

          // Apply the response headers Supabase requires to prevent CDN/proxy
          // caching of auth-cookie responses.
          for (const [key, value] of Object.entries(headers)) {
            supabaseResponse.headers.set(key, value)
          }
        },
      },
    },
  )

  // Refresh the session. Do not add logic between createServerClient and this.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return { response: supabaseResponse, user }
}
