import { z } from "zod"
import type { Routine, RoutineStep, StepCategory, TimeOfDay } from "@/types/routine"

export const stepCategorySchema = z.enum([
  "cleanser",
  "toner",
  "serum",
  "moisturizer",
  "sunscreen",
  "exfoliant",
  "mask",
  "eye-cream",
  "treatment",
  "oil",
])

const geminiStepSchema = z.object({
  name: z.string().min(1),
  category: stepCategorySchema,
  description: z.string().min(1),
  product_suggestion: z.string().optional(),
  time_of_day: z.enum(["am", "pm"]),
})

export const geminiRoutineSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  am_steps: z.array(geminiStepSchema),
  pm_steps: z.array(geminiStepSchema),
})

export type GeminiRoutineOutput = z.infer<typeof geminiRoutineSchema>

function mapStep(step: GeminiRoutineOutput["am_steps"][number], index: number): RoutineStep {
  return {
    name: step.name,
    category: step.category as StepCategory,
    description: step.description,
    productSuggestion: step.product_suggestion,
    timeOfDay: step.time_of_day as TimeOfDay,
    order: index + 1,
  }
}

export function transformToRoutine(gemini: GeminiRoutineOutput): Routine {
  return {
    title: gemini.title,
    description: gemini.description,
    amSteps: gemini.am_steps.map((s, i) => mapStep(s, i)),
    pmSteps: gemini.pm_steps.map((s, i) => mapStep(s, i)),
  }
}
