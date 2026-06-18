"use server"

import { createClient } from "@/lib/supabase/server"
import type { QuestionnaireAnswers } from "@/types/questionnaire"
import type { Routine } from "@/types/routine"

export async function saveRoutine(answers: QuestionnaireAnswers, routine: Routine) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error("Not authenticated")
  }

  const { data: questionnaire, error: qError } = await supabase
    .from("questionnaires")
    .insert({ user_id: user.id, answers: answers as unknown as Record<string, unknown> })
    .select("id")
    .single()

  if (qError) throw qError

  const { data: savedRoutine, error: rError } = await supabase
    .from("routines")
    .insert({
      user_id: user.id,
      questionnaire_id: questionnaire.id,
      title: routine.title,
      description: routine.description ?? null,
    })
    .select("id")
    .single()

  if (rError) throw rError

  const allSteps = [...routine.amSteps, ...routine.pmSteps]

  if (allSteps.length > 0) {
    const { error: sError } = await supabase.from("routine_steps").insert(
      allSteps.map((step) => ({
        routine_id: savedRoutine.id,
        name: step.name,
        category: step.category,
        description: step.description,
        product_suggestion: step.productSuggestion ?? null,
        time_of_day: step.timeOfDay,
        order: step.order,
      })),
    )

    if (sError) throw sError
  }

  return savedRoutine.id
}
