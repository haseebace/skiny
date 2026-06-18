"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sun, Moon, Clock, Check, Sparkles } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"
import { cn } from "@/lib/utils"

interface SavedStep {
  id: string
  routine_id: string
  name: string
  category: string
  description: string | null
  product_suggestion: string | null
  time_of_day: string
  order: number
}

interface SavedRoutine {
  id: string
  user_id: string
  questionnaire_id: string
  title: string
  description: string | null
  created_at: string
  updated_at: string | null
  routine_steps: SavedStep[]
}

interface ReminderCardProps {
  profile: {
    id: string
    display_name: string | null
    morning_reminder_time: string
    evening_reminder_time: string
  } | null
  routines: SavedRoutine[]
}

export function ReminderCard({ profile, routines }: ReminderCardProps) {
  const shouldReduce = usePrefersReducedMotion()
  const latestRoutine = routines[0] // Get the most recently saved routine

  const [currentDate, setCurrentDate] = useState<Date | null>(null)
  const [activeTab, setActiveTab] = useState<"am" | "pm">("am")
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({})

  // Set the current time on mount (client-side only to prevent hydration mismatch)
  useEffect(() => {
    setCurrentDate(new Date())

    const timer = setInterval(() => {
      setCurrentDate(new Date())
    }, 60000)

    return () => clearInterval(timer)
  }, [])

  // Determine the default active tab based on the current time and user's reminder settings
  useEffect(() => {
    if (!currentDate) return

    const currentHour = currentDate.getHours()
    const currentMinute = currentDate.getMinutes()
    const currentTotalMinutes = currentHour * 60 + currentMinute

    const morningTimeStr = profile?.morning_reminder_time || "08:00"
    const [morningHour, morningMinute] = morningTimeStr.split(":").map(Number)
    const morningTotalMinutes = morningHour * 60 + morningMinute

    const eveningTimeStr = profile?.evening_reminder_time || "20:00"
    const [eveningHour, eveningMinute] = eveningTimeStr.split(":").map(Number)
    const eveningTotalMinutes = eveningHour * 60 + eveningMinute

    if (currentTotalMinutes >= eveningTotalMinutes || currentTotalMinutes < morningTotalMinutes) {
      setActiveTab("pm")
    } else {
      setActiveTab("am")
    }
  }, [currentDate, profile])

  if (!latestRoutine) return null

  // Filter steps for the active tab
  const steps = latestRoutine.routine_steps
    .filter((s) => s.time_of_day === activeTab || s.time_of_day === "both")
    .sort((a, b) => a.order - b.order)

  const reminderTime =
    activeTab === "am"
      ? profile?.morning_reminder_time?.slice(0, 5) || "08:00"
      : profile?.evening_reminder_time?.slice(0, 5) || "20:00"

  const toggleStep = (stepId: string) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }))
  }

  // Check if all steps in this view are completed
  const activeStepsCount = steps.length
  const completedCount = steps.filter((s) => completedSteps[s.id]).length
  const isAllCompleted = activeStepsCount > 0 && completedCount === activeStepsCount

  const formatCategory = (cat: string) => {
    return cat.replace("-", " ").replace("_", " ")
  }

  return (
    <Card className="relative overflow-hidden border-0 bg-card shadow-card rounded-2xl">
      {/* Decorative background glow for active mode */}
      <div
        className={cn(
          "absolute -right-20 -top-20 size-64 rounded-full blur-3xl opacity-10 transition-colors duration-700",
          activeTab === "am" ? "bg-brand-coral" : "bg-brand-purple",
        )}
      />

      <CardHeader className="p-6 pb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-xl font-semibold text-ink flex items-center gap-2">
            {activeTab === "am" ? (
              <Sun className="size-5 text-brand-coral" />
            ) : (
              <Moon className="size-5 text-brand-purple" />
            )}
            Your {activeTab === "am" ? "morning" : "evening"} routine
          </CardTitle>
          <CardDescription className="text-steel flex items-center gap-1.5 mt-1">
            <Clock className="size-3.5" /> Scheduled for {reminderTime}
          </CardDescription>
        </div>

        {/* Tab Switcher */}
        <div className="flex rounded-full bg-surface p-1 self-start sm:self-auto border border-hairline-soft">
          <button
            onClick={() => {
              setActiveTab("am")
              setCompletedSteps({})
            }}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 flex items-center gap-1",
              activeTab === "am"
                ? "bg-canvas text-ink shadow-sm"
                : "text-steel hover:text-ink",
            )}
          >
            <Sun className="size-3.5" />
            AM
          </button>
          <button
            onClick={() => {
              setActiveTab("pm")
              setCompletedSteps({})
            }}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 flex items-center gap-1",
              activeTab === "pm"
                ? "bg-canvas text-ink shadow-sm"
                : "text-steel hover:text-ink",
            )}
          >
            <Moon className="size-3.5" />
            PM
          </button>
        </div>
      </CardHeader>

      <CardContent className="px-6 pb-6 pt-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={shouldReduce ? { opacity: 1, x: 0 } : { opacity: 0, x: activeTab === "am" ? -10 : 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={shouldReduce ? { opacity: 1, x: 0 } : { opacity: 0, x: activeTab === "am" ? 10 : -10 }}
            transition={shouldReduce ? { duration: 0 } : { duration: 0.3, ease: "easeInOut" }}
            className="space-y-4"
          >
            {steps.length === 0 ? (
              <p className="text-center py-6 text-sm text-steel">
                No steps scheduled for this time.
              </p>
            ) : (
              <div className="divide-y divide-hairline-soft">
                {steps.map((step, idx) => {
                  const isDone = !!completedSteps[step.id]
                  return (
                    <div
                      key={step.id}
                      className={cn(
                        "flex items-start gap-4 py-4 first:pt-0 last:pb-0 transition-opacity duration-300",
                        isDone ? "opacity-60" : "opacity-100",
                      )}
                    >
                      <button
                        onClick={() => toggleStep(step.id)}
                        className={cn(
                          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-stone/50 transition-all duration-200",
                          isDone
                            ? "border-success-text bg-success-bg text-success-text"
                            : "bg-canvas hover:border-ink",
                        )}
                        aria-label={isDone ? "Mark step incomplete" : "Mark step complete"}
                      >
                        {isDone && <Check className="size-3" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "text-sm font-semibold transition-all duration-300",
                              isDone ? "line-through text-stone" : "text-ink",
                            )}
                          >
                            {idx + 1}. {step.name}
                          </span>
                          <span className="inline-flex rounded-full bg-surface border border-hairline px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-steel">
                            {formatCategory(step.category)}
                          </span>
                        </div>
                        {step.description && (
                          <p
                            className={cn(
                              "mt-1 text-sm transition-all duration-300",
                              isDone ? "text-stone" : "text-steel",
                            )}
                          >
                            {step.description}
                          </p>
                        )}
                        {step.product_suggestion && !isDone && (
                          <p className="mt-1.5 text-xs text-brand-blue-mid font-medium">
                            Suggestion: {step.product_suggestion}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Full routine completed banner */}
        <AnimatePresence>
          {isAllCompleted && (
            <motion.div
              initial={shouldReduce ? { opacity: 1 } : { opacity: 0, height: 0, marginTop: 0 }}
              animate={shouldReduce ? { opacity: 1 } : { opacity: 1, height: "auto", marginTop: 16 }}
              exit={shouldReduce ? { opacity: 1 } : { opacity: 0, height: 0, marginTop: 0 }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-3 rounded-xl bg-success-bg p-4 text-success-text">
                <Sparkles className="size-5 shrink-0 animate-bounce" />
                <div className="text-sm font-semibold">
                  Glow on! You&apos;ve completed all steps in your {activeTab === "am" ? "morning" : "evening"} routine. ✨
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  )
}
