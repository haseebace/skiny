import { createBrowserClient } from "@supabase/ssr"

/**
 * Browser Supabase client for use in Client Components.
 *
 * Uses `createBrowserClient` from `@supabase/ssr` which manages auth sessions
 * via cookies and falls back to `document.cookie` automatically. Only the
 * `NEXT_PUBLIC_*` env vars are used here — never import the service role key
 * on the client.
 *
 * Returns `null` when env vars are missing (e.g. during a local build without
 * a .env file). Callers should treat a null client as "not authenticated".
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    return null
  }

  return createBrowserClient(url, key)
}
