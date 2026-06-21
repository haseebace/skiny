"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Header } from "@/components/layout/header"
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"
import { GoogleButton } from "@/components/auth/google-button"
import { createClient } from "@/lib/supabase/client"

export default function SignupPage() {
  const router = useRouter()
  const shouldReduce = usePrefersReducedMotion()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get("redirect") || "/dashboard"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    if (!supabase) {
      setError("Authentication is not configured.")
      setLoading(false)
      return
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // If email confirmation is disabled (auto-confirm), the session is
    // created immediately and we can redirect. Otherwise, tell the user to
    // check their email.
    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (session) {
      router.push(redirectTo)
      router.refresh()
    } else {
      setSuccess(true)
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-canvas">
      <div className="gradient-mesh pointer-events-none absolute inset-0 opacity-60" />
      <div className="grain absolute inset-0" />

      <Header />

      <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center bg-canvas px-6 py-12">
        <motion.div
          initial={shouldReduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduce ? { duration: 0 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          <div className="rounded-3xl bg-card p-8 shadow-card sm:p-10">
            {success ? (
              <div className="text-center">
                <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  Check your email
                </h1>
                <p className="mt-3 text-steel">
                  We sent a confirmation link to{" "}
                  <strong className="text-ink">{email}</strong>. Click the link
                  to activate your account, then log in.
                </p>
                <Link
                  href="/login"
                  className="mt-6 inline-block rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-canvas hover:bg-charcoal"
                >
                  Go to login
                </Link>
              </div>
            ) : (
              <>
                <div className="mb-8 text-center">
                  <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                    Create your account
                  </h1>
                  <p className="mt-2 text-steel">
                    Save routines, set reminders, and track your skincare.
                  </p>
                </div>

                <GoogleButton
                  redirectTo={redirectTo}
                  className="w-full border-hairline text-ink hover:bg-surface"
                />

                <div className="my-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-hairline" />
                  <span className="text-xs font-medium text-stone">OR</span>
                  <div className="h-px flex-1 bg-hairline" />
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="email"
                      className="text-sm font-medium text-ink"
                    >
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      autoComplete="email"
                      className="h-11 rounded-lg border-hairline bg-canvas text-ink focus-visible:ring-brand-blue-deep/40"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="password"
                      className="text-sm font-medium text-ink"
                    >
                      Password
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      className="h-11 rounded-lg border-hairline bg-canvas text-ink focus-visible:ring-brand-blue-deep/40"
                    />
                  </div>

                  {error && (
                    <p className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    size="sm"
                    disabled={loading}
                    className="w-full bg-ink text-canvas hover:bg-charcoal"
                  >
                    {loading ? "Creating account..." : "Sign up"}
                  </Button>
                </form>

                <p className="mt-6 text-center text-sm text-steel">
                  Already have an account?{" "}
                  <Link
                    href={`/login${redirectTo !== "/dashboard" ? `?redirect=${redirectTo}` : ""}`}
                    className="font-medium text-ink underline-offset-4 hover:underline"
                  >
                    Log in
                  </Link>
                </p>
              </>
            )}
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-steel transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-4" />
              Back to home
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
