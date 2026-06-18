import { NextResponse, type NextRequest } from "next/server"

import { updateSession } from "@/lib/supabase/middleware"

/**
 * Routes that require authentication. Unauthenticated users are redirected
 * to /login with a `redirect` query param so they return after auth.
 */
const protectedPaths = ["/dashboard", "/profile"]

/**
 * Auth-aware routes. Authenticated users visiting these are redirected to
 * /dashboard instead (no point logging in twice).
 */
const authRoutes = ["/login", "/signup"]

export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request)

  const { pathname } = request.nextUrl

  // Protect routes — redirect to login if not authenticated
  const isProtected = protectedPaths.some((p) => pathname.startsWith(p))
  if (isProtected && !user) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = "/login"
    redirectUrl.searchParams.set("redirect", pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // Auth routes — redirect to dashboard if already authenticated
  const isAuthRoute = authRoutes.some((p) => pathname.startsWith(p))
  if (isAuthRoute && user) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = "/dashboard"
    redirectUrl.search = ""
    return NextResponse.redirect(redirectUrl)
  }

  return response
}

export const config = {
  matcher: [
    // Run on all routes except static assets, API routes, and Next internals
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
}
