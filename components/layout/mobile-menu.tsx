"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { LogOut, User as UserIcon, LayoutGrid } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { MenuIcon } from "@/components/animate-ui/icons/menu"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/questionnaire", label: "Routine" },
  { href: "#", label: "About" },
]

const itemVariants = {
  hidden: { opacity: 0, scale: 0.985, filter: "blur(3px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  },
  exit: {
    opacity: 0,
    scale: 0.985,
    filter: "blur(2px)",
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
  },
}

const sectionWrapperVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.08,
    },
  },
}

export function MobileMenu() {
  const router = useRouter()
  const { user, loading, signOut } = useAuth()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  function close() {
    setOpen(false)
  }

  async function handleSignOut() {
    await signOut()
    close()
    router.push("/")
    router.refresh()
  }

  const displayName =
    (user?.user_metadata?.display_name as string | undefined) ||
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email?.split("@")[0]

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="flex size-12 items-center justify-center rounded-full bg-card text-ink transition-colors hover:bg-surface md:hidden"
      >
        <MenuIcon size={24} animate={open} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={{
              hidden: { x: "100%" },
              visible: {
                x: 0,
                transition: {
                  duration: 0.8,
                  ease: [0.22, 1, 0.36, 1],
                  staggerChildren: 0.08,
                  delayChildren: 0.55,
                },
              },
              exit: {
                x: "100%",
                transition: {
                  duration: 0.4,
                  ease: [0.22, 1, 0.36, 1],
                  staggerChildren: 0.04,
                  staggerDirection: -1,
                },
              },
            }}
            className="fixed bottom-0 left-0 right-0 top-16 z-40 flex flex-col bg-canvas md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile menu"
          >
            <nav className="flex flex-1 flex-col gap-2 overflow-y-auto px-6 py-10">
              {navLinks.map((link) => (
                <motion.div
                  key={link.label}
                  variants={itemVariants}
                >
                  <Link
                    href={link.href}
                    onClick={close}
                    className="block rounded-2xl px-4 py-4 text-2xl font-semibold tracking-tight text-ink transition-colors hover:bg-surface"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}

              <motion.div
                variants={itemVariants}
                className="my-6 h-px bg-hairline"
              />

              {loading ? (
                <motion.div
                  variants={itemVariants}
                  className="h-12 animate-pulse rounded-full bg-surface"
                />
              ) : user ? (
                <motion.div
                  variants={sectionWrapperVariants}
                  className="space-y-3"
                >
                  <motion.div
                    variants={itemVariants}
                    className="rounded-2xl bg-surface px-4 py-3"
                  >
                    <p className="truncate text-sm font-semibold text-ink">
                      {displayName}
                    </p>
                    {user.email && (
                      <p className="truncate text-xs text-steel">{user.email}</p>
                    )}
                  </motion.div>
                  <motion.div variants={itemVariants}>
                    <Link
                      href="/dashboard"
                      onClick={close}
                      className="flex items-center gap-3 rounded-2xl px-4 py-3 text-base font-medium text-ink transition-colors hover:bg-surface"
                    >
                      <LayoutGrid className="size-5 text-steel" />
                      Dashboard
                    </Link>
                  </motion.div>
                  <motion.div variants={itemVariants}>
                    <Link
                      href="/profile"
                      onClick={close}
                      className="flex items-center gap-3 rounded-2xl px-4 py-3 text-base font-medium text-ink transition-colors hover:bg-surface"
                    >
                      <UserIcon className="size-5 text-steel" />
                      Profile
                    </Link>
                  </motion.div>
                  <motion.div variants={itemVariants}>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-base font-medium text-ink transition-colors hover:bg-surface"
                    >
                      <LogOut className="size-5 text-steel" />
                      Log out
                    </button>
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  variants={sectionWrapperVariants}
                  className="flex flex-col gap-3"
                >
                  <motion.div variants={itemVariants}>
                    <Button
                      asChild
                      variant="outline"
                      size="lg"
                      className="h-12 w-full rounded-full border-transparent px-6 text-base text-ink ring-1 ring-inset ring-ink hover:bg-ink hover:text-canvas"
                    >
                      <Link href="/login" onClick={close}>
                        Log in
                      </Link>
                    </Button>
                  </motion.div>
                  <motion.div variants={itemVariants}>
                    <Button
                      asChild
                      size="lg"
                      className="h-12 w-full rounded-full bg-ink px-6 text-base text-canvas hover:bg-charcoal"
                    >
                      <Link href="/signup" onClick={close}>
                        Get started
                      </Link>
                    </Button>
                  </motion.div>
                </motion.div>
              )}
            </nav>

            <motion.div
              variants={itemVariants}
              className="border-t border-hairline-soft px-6 py-6"
            >
              <p className="text-xs text-stone">
                © {new Date().getFullYear()} Skiny. A prototype.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
