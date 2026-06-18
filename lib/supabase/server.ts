import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"

/**
 * Server Supabase client for use in Server Components, Server Actions, and
 * Route Handlers. Creates a fresh, per-request client backed by the incoming
 * request's cookies.
 *
 * `setAll` is wrapped in a try/catch because `cookies().set()` throws when
 * called from a Server Component (it is only allowed in Server Actions / Route
 * Handlers). Session refresh is handled by the middleware/proxy helper in
 * `lib/supabase/middleware.ts`, so a thrown `set` here can be safely ignored.
 */
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          } catch {
            // Called from a Server Component where cookies cannot be set.
            // The middleware refreshes the session and persists cookies.
          }
        },
      },
    },
  )
}
