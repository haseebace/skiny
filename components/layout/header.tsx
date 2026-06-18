"use client"

import Link from "next/link"
import { motion } from "framer-motion"

import { MobileMenu } from "@/components/layout/mobile-menu"
import { UserMenu } from "@/components/layout/user-menu"
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"
import { cn } from "@/lib/utils"

interface HeaderProps {
  className?: string
}

export function Header({ className }: HeaderProps) {
  const shouldReduce = usePrefersReducedMotion()
  return (
    <motion.header
      initial={shouldReduce ? { y: 0, opacity: 1 } : { y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={
        shouldReduce
          ? { duration: 0 }
          : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
      }
      className={cn(
        "top-0 z-50 w-full bg-canvas",
        className
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-8">
        <Link href="/" className="group flex items-center gap-2">
          <span className="text-xl font-black tracking-tight text-ink">
            Skiny
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/"
            className="text-sm font-medium text-steel transition-colors hover:text-ink"
          >
            Home
          </Link>
          <Link
            href="/questionnaire"
            className="text-sm font-medium text-steel transition-colors hover:text-ink"
          >
            Routine
          </Link>
          <Link
            href="#"
            className="text-sm font-medium text-steel transition-colors hover:text-ink"
          >
            About
          </Link>
        </nav>

        <div className="flex items-center justify-end gap-3">
          <div className="hidden md:flex">
            <UserMenu />
          </div>
          <MobileMenu />
        </div>
      </div>
    </motion.header>
  )
}
