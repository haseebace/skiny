"use client"

import { useEffect } from "react"
import { AlertCircle, RefreshCcw } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <div className="mb-6 flex size-14 items-center justify-center rounded-full bg-red-50">
        <AlertCircle className="size-7 text-error" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-ink">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-steel">
        An unexpected error occurred. Please try again.
      </p>
      <Button
        size="sm"
        onClick={reset}
        className="mt-6 bg-ink text-canvas hover:bg-charcoal"
      >
        <RefreshCcw className="mr-2 size-4" />
        Try again
      </Button>
    </div>
  )
}