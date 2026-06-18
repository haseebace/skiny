import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <p className="text-7xl font-semibold tracking-tighter text-ink">404</p>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-steel">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Button
        asChild
        size="sm"
        className="mt-6 bg-ink text-canvas hover:bg-charcoal"
      >
        <Link href="/">
          <ArrowLeft className="mr-2 size-4" />
          Back to home
        </Link>
      </Button>
    </div>
  )
}