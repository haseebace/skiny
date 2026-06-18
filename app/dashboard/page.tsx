import Link from "next/link"
import { Sparkles } from "lucide-react"

import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Header } from "@/components/layout/header"
import { RoutineList } from "@/components/dashboard/routine-list"
import { ReminderCard } from "@/components/dashboard/reminder-card"

async function getDashboardData() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { profile: null, routines: [] }

  const [profileResult, routinesResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single(),
    supabase
      .from("routines")
      .select(`*, routine_steps (*)`)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ])

  return {
    profile: profileResult.data ?? null,
    routines: routinesResult.data ?? [],
  }
}

export default async function DashboardPage() {
  const { profile, routines } = await getDashboardData()

  return (
    <div className="relative min-h-screen bg-canvas">
      <Header />

      <main className="relative px-6 py-12 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="mb-10">
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Your routines
            </h1>
            <p className="mt-2 text-steel">
              Manage your saved skincare routines.
            </p>
          </div>

          {routines.length === 0 ? (
            <div className="flex flex-col items-center gap-6 py-16 text-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-surface">
                <Sparkles className="size-7 text-stone" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-ink">
                  No saved routines
                </h2>
                <p className="mt-1 text-steel">
                  Complete the questionnaire and save your first routine.
                </p>
              </div>
              <Button
                asChild
                size="sm"
                className="bg-ink text-canvas hover:bg-charcoal"
              >
                <Link href="/questionnaire">Generate a routine</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-12">
              <ReminderCard profile={profile} routines={routines} />

              <div className="space-y-6">
                <h2 className="text-2xl font-semibold tracking-tight text-ink">
                  All saved routines
                </h2>
                <RoutineList routines={routines} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
