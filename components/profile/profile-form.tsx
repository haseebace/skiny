"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { User, Mail, Bell, Loader2 } from "lucide-react"

import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updateProfile } from "@/actions/update-profile"

interface ProfileFormProps {
  profile: {
    id: string
    display_name: string | null
    morning_reminder_time: string
    evening_reminder_time: string
  } | null
  email?: string
}

export function ProfileForm({ profile, email }: ProfileFormProps) {
  const router = useRouter()
  const shouldReduce = usePrefersReducedMotion()
  const [isPending, startTransition] = useTransition()

  // Format the time strings from HH:MM:SS (standard postgres time) to HH:MM (for input type="time")
  const formatTime = (
    timeStr: string | undefined | null,
    defaultTime: string
  ) => {
    if (!timeStr) return defaultTime
    const parts = timeStr.split(":")
    if (parts.length >= 2) {
      return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`
    }
    return defaultTime
  }

  const [displayName, setDisplayName] = useState(profile?.display_name || "")
  const [morningTime, setMorningTime] = useState(
    formatTime(profile?.morning_reminder_time, "08:00")
  )
  const [eveningTime, setEveningTime] = useState(
    formatTime(profile?.evening_reminder_time, "20:00")
  )

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    startTransition(async () => {
      try {
        await updateProfile({
          displayName: displayName.trim() || null,
          morningReminderTime: morningTime,
          eveningReminderTime: eveningTime,
        })
        toast.success("Profile updated successfully")
        router.refresh()
      } catch (err: any) {
        toast.error(err.message || "Failed to update profile")
      }
    })
  }

  return (
    <motion.div
      initial={shouldReduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduce
          ? { duration: 0 }
          : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
      }
    >
      <form onSubmit={handleSubmit}>
        <Card className="rounded-2xl border border-0 border-hairline bg-card shadow-card">
          <CardHeader className="p-6">
            <CardTitle className="flex items-center gap-2 text-xl font-semibold text-ink">
              <User className="size-5 text-steel" /> Personal details
            </CardTitle>
            <CardDescription className="text-steel">
              Update your basic account details and display name.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-6 pb-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-ink">
                Email address
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  defaultValue={email}
                  disabled
                  className="h-11 cursor-not-allowed rounded-lg border-hairline bg-surface pl-10 text-stone"
                />
                <Mail className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone" />
              </div>
              <p className="text-xs text-steel">
                Email cannot be changed as it is linked to your login
                credentials.
              </p>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="displayName"
                className="text-sm font-medium text-ink"
              >
                Display name
              </Label>
              <div className="relative">
                <Input
                  id="displayName"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Alex"
                  className="h-11 rounded-lg border-hairline bg-card pl-10 text-ink focus-visible:ring-brand-blue-deep/40"
                />
                <User className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-steel" />
              </div>
            </div>
          </CardContent>

          <div className="h-px bg-hairline-soft" />

          <CardHeader className="p-6">
            <CardTitle className="flex items-center gap-2 text-xl font-semibold text-ink">
              <Bell className="size-5 text-steel" /> Routine reminders
            </CardTitle>
            <CardDescription className="text-steel">
              Set the times when you want to receive morning and evening
              skincare routine reminders.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 px-6 pb-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="morningTime"
                className="text-sm font-medium text-ink"
              >
                Morning reminder time
              </Label>
              <Input
                id="morningTime"
                type="time"
                value={morningTime}
                onChange={(e) => setMorningTime(e.target.value)}
                required
                className="h-11 rounded-lg border-hairline bg-card text-ink focus-visible:ring-brand-blue-deep/40"
              />
              <p className="text-xs text-steel">
                We will prioritize morning routines starting from this hour.
              </p>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="eveningTime"
                className="text-sm font-medium text-ink"
              >
                Evening reminder time
              </Label>
              <Input
                id="eveningTime"
                type="time"
                value={eveningTime}
                onChange={(e) => setEveningTime(e.target.value)}
                required
                className="h-11 rounded-lg border-hairline bg-card text-ink focus-visible:ring-brand-blue-deep/40"
              />
              <p className="text-xs text-steel">
                We will prioritize evening routines starting from this hour.
              </p>
            </div>
          </CardContent>

          <CardFooter className="flex items-center justify-end border-t border-hairline bg-surface-soft/40 px-6 py-4">
            <Button
              type="submit"
              disabled={isPending}
              className="h-10 rounded-full bg-ink px-6 font-medium text-canvas hover:bg-charcoal"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Saving changes
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </motion.div>
  )
}
