import { Sparkles } from "lucide-react"

export default function Loading() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-surface animate-pulse">
        <Sparkles className="size-5 text-steel" />
      </div>
      <p className="mt-4 text-sm text-steel">Loading...</p>
    </div>
  )
}