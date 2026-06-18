"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { LogOut, User as UserIcon, LayoutGrid } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"

export function UserMenu() {
  const router = useRouter()
  const { user, loading, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  if (loading) {
    return <div className="size-9 animate-pulse rounded-full bg-surface" />
  }

  if (!user) {
    return (
      <div className="flex items-center gap-3">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="hidden h-10 min-w-24 border-transparent px-6 text-ink ring-1 ring-inset ring-ink hover:bg-ink hover:text-canvas md:inline-flex"
        >
          <Link href="/login">Log in</Link>
        </Button>
        <Button
          asChild
          size="sm"
          className="h-10 min-w-24 bg-ink px-6 text-canvas hover:bg-charcoal"
        >
          <Link href="/signup">Get started</Link>
        </Button>
      </div>
    )
  }

  const displayName =
    (user.user_metadata?.display_name as string | undefined) ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0]

  const initial = (displayName || "U").charAt(0).toUpperCase()

  async function handleSignOut() {
    await signOut()
    setOpen(false)
    router.push("/")
    router.refresh()
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="User menu"
        aria-expanded={open}
        className="flex size-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-canvas transition-transform hover:scale-105"
      >
        {initial}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-56 overflow-hidden rounded-2xl border border-hairline bg-card shadow-dropdown">
          <div className="border-b border-hairline-soft px-4 py-3">
            <p className="truncate text-sm font-semibold text-ink">{displayName}</p>
            {user.email && (
              <p className="truncate text-xs text-steel">{user.email}</p>
            )}
          </div>
          <div className="py-1">
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-charcoal transition-colors hover:bg-surface"
            >
              <LayoutGrid className="size-4 text-steel" />
              Dashboard
            </Link>
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-charcoal transition-colors hover:bg-surface"
            >
              <UserIcon className="size-4 text-steel" />
              Profile
            </Link>
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-charcoal transition-colors hover:bg-surface"
            >
              <LogOut className="size-4 text-steel" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
