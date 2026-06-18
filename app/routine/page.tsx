"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { RefreshCcw, Bookmark, Sparkles, Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Header } from "@/components/layout/header"
import { RoutineDisplay } from "@/components/routine/routine-display"
import { useAuth } from "@/hooks/use-auth"
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"
import { generateDeterministicRoutine } from "@/lib/routine-generator"
import { generateRoutine } from "@/actions/generate-routine"
import { saveRoutine } from "@/actions/save-routine"
import { defaultAnswers, STORAGE_KEY } from "@/lib/questionnaire-storage"
import type { QuestionnaireAnswers } from "@/types/questionnaire"
import type { Routine } from "@/types/routine"

export default function RoutinePage() {
  const router = useRouter()
  const shouldReduce = usePrefersReducedMotion()
  const { user, loading: authLoading } = useAuth()
  const [answers, setAnswers] = useState<QuestionnaireAnswers | null>(null)
  const [routine, setRoutine] = useState<Routine | null>(null)
  const [generating, setGenerating] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const initialized = useRef(false)

  const hasAnswers =
    answers !== null &&
    answers.skinType !== null &&
    answers.experienceLevel !== null &&
    answers.budget !== null

  const doGenerate = useCallback(async (answers: QuestionnaireAnswers) => {
    setGenerating(true)

    const result = await generateRoutine(answers)

    if (result.routine) {
      setRoutine(result.routine)
    } else {
      const fallback = generateDeterministicRoutine({
        skinType: answers.skinType!,
        experience: answers.experienceLevel!,
        concerns: answers.concerns,
        goals: answers.goals,
        time:
          answers.timeAvailable.morning && answers.timeAvailable.evening
            ? "full"
            : answers.timeAvailable.minutesPerSession <= 3
              ? "minimal"
              : "moderate",
        sensitivities: answers.sensitivities,
        includeMorning: answers.timeAvailable.morning,
        includeEvening: answers.timeAvailable.evening,
      })

      setRoutine(fallback)
    }

    setGenerating(false)
  }, [])

  const savingRef = useRef(false)

  const handleSave = useCallback(async () => {
    if (!answers || !routine || savingRef.current) return
    savingRef.current = true
    setSaving(true)
    try {
      await saveRoutine(answers, routine)
      setSaved(true)
      setTimeout(() => router.push("/dashboard"), 1200)
    } catch {
      savingRef.current = false
      setSaving(false)
    }
  }, [answers, routine, router])

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    let parsed: QuestionnaireAnswers | null = null

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        parsed = { ...defaultAnswers, ...JSON.parse(stored) }
      }
    } catch {
      // ignore
    }

    setAnswers(parsed)
    setHydrated(true)

    if (
      parsed &&
      parsed.skinType &&
      parsed.experienceLevel &&
      parsed.budget
    ) {
      initialized.current = true
      doGenerate(parsed)
    }
  }, [doGenerate])
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!hasAnswers || initialized.current) return
    initialized.current = true
    doGenerate(answers)
  }, [hasAnswers, answers, doGenerate])

  if (!hydrated) {
    return (
      <div className="relative min-h-screen bg-canvas">
        <Header />
        <main className="relative flex min-h-[60vh] items-center justify-center px-6">
          <p className="text-steel">Loading...</p>
        </main>
      </div>
    )
  }

  if (!hasAnswers) {
    return (
      <div className="relative min-h-screen bg-canvas">
        <Header />
        <main className="relative flex min-h-[60vh] flex-col items-center justify-center gap-6 px-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            No routine yet
          </h1>
          <p className="max-w-md text-steel">
            Complete the questionnaire first to generate your personalized routine.
          </p>
            <Button
              asChild
              size="sm"
              className="bg-ink text-canvas hover:bg-charcoal"
            >
            <Link href="/questionnaire">Start questionnaire</Link>
          </Button>
        </main>
      </div>
    )
  }

  if (generating || !routine) {
    return (
      <div className="relative min-h-screen bg-canvas">
        <Header />
        <main className="relative flex min-h-[60vh] flex-col items-center justify-center gap-6 px-6 text-center">
          <motion.div
            animate={shouldReduce ? { rotate: 0 } : { rotate: 360 }}
            transition={{ repeat: Infinity, duration: shouldReduce ? 0 : 2, ease: "linear" }}
          >
            <Sparkles className="size-10 text-brand-purple" />
          </motion.div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Crafting your routine
          </h1>
          <p className="max-w-md text-steel">
            Our skincare expert is putting together your personalized AM/PM routine...
          </p>
        </main>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-canvas">
      <Header />

      <main className="relative px-6 py-12 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl">

          <RoutineDisplay
            routine={routine}
            showMorning={answers.timeAvailable.morning}
            showEvening={answers.timeAvailable.evening}
          />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
          >
            <Button
              size="sm"
              variant="outline"
              className="border-ink text-ink hover:bg-ink hover:text-canvas"
              onClick={() => doGenerate(answers)}
            >
              <RefreshCcw className="mr-2 size-4" />
              Regenerate
            </Button>

            {authLoading ? (
              <div className="h-11 w-40 animate-pulse rounded-full bg-surface" />
            ) : saved ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-2 rounded-full bg-success-bg px-5 py-2.5 text-sm font-medium text-success-text"
              >
                <Check className="size-4" />
                Saved — redirecting...
              </motion.div>
            ) : user ? (
              <Button
                size="sm"
                className="bg-ink text-canvas hover:bg-charcoal"
                onClick={handleSave}
                disabled={saving}
              >
                <Bookmark className="mr-2 size-4" />
                {saving ? "Saving..." : "Save routine"}
              </Button>
            ) : (
              <Button
                asChild
                size="sm"
                className="bg-ink text-canvas hover:bg-charcoal"
              >
                <Link href="/signup?redirect=/routine">
                  <Bookmark className="mr-2 size-4" />
                  Sign up to save routine
                </Link>
              </Button>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  )
}
