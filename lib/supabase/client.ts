import { createBrowserClient } from "@supabase/ssr"

/**
 * Browser Supabase client for use in Client Components.
 *
 * Uses `createBrowserClient` from `@supabase/ssr` which manages auth sessions
 * via cookies and falls back to `document.cookie` automatically. Only the
 * `NEXT_PUBLIC_*` env vars are used here — never import the service role key
 * on the client.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
