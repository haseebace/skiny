import type { SkinType, Concern, Goal, TimeBudget, ExperienceLevel, Sensitivity } from "@/types/questionnaire"
import type { RoutineStep, StepCategory } from "@/types/routine"

interface RoutineInput {
  skinType: SkinType
  experience: ExperienceLevel
  concerns: Concern[]
  goals: Goal[]
  time: TimeBudget
  sensitivities: Sensitivity[]
  includeMorning?: boolean
  includeEvening?: boolean
}

function makeStep(
  name: string,
  category: StepCategory,
  description: string,
  timeOfDay: "am" | "pm",
  order: number,
  productSuggestion?: string
): RoutineStep {
  return { name, category, description, timeOfDay, order, ...(productSuggestion ? { productSuggestion } : {}) }
}

function reorderSteps(steps: RoutineStep[]): RoutineStep[] {
  return steps.map((step, i) => ({ ...step, order: i + 1 }))
}

function applyExperienceLevel(steps: RoutineStep[], experience: ExperienceLevel): void {
  if (experience === "intermediate") return

  for (const step of steps) {
    const name = step.name.toLowerCase()
    const isRetinol = name.includes("retinol")
    const isAcid = step.category === "exfoliant" || (step.category === "serum" && name.includes("acid"))
    const isBpo = name.includes("benzoyl peroxide")
    const isTreatment = step.category === "treatment" || step.category === "exfoliant"

    if (experience === "beginner") {
      if (isRetinol) {
        step.description = "Gentle cell turnover — start twice weekly and build slowly."
        step.productSuggestion = step.productSuggestion
          ? `${step.productSuggestion} — beginner: bakuchiol or 0.025% retinol`
          : "Beginner-friendly: bakuchiol or 0.025% retinol, 2x weekly"
      } else if (isAcid) {
        step.productSuggestion = step.productSuggestion
          ? `${step.productSuggestion} — low concentration advised`
          : "Start gentle: low-percentage or mandelic/lactic acid, 1x weekly"
      } else if (isBpo) {
        step.productSuggestion = "Low-strength 2.5% benzoyl peroxide, as short-contact rinse-off"
      } else if (isTreatment) {
        step.productSuggestion = step.productSuggestion
          ? `${step.productSuggestion} — introduce slowly`
          : "Introduce slowly — patch test first, 1-2x weekly"
      }
    } else if (experience === "advanced") {
      if (isRetinol) {
        step.description = "Boost cell turnover overnight — advanced strength."
        step.productSuggestion = step.productSuggestion
          ? `${step.productSuggestion} — advanced: 0.5-1% retinol`
          : "Advanced: 0.5-1% retinol, nightly if tolerated"
      } else if (isAcid) {
        step.productSuggestion = step.productSuggestion
          ? `${step.productSuggestion} — advanced strength`
          : "Advanced: 2% BHA or 7-10% glycolic, 2-3x weekly"
      } else if (isBpo) {
        step.productSuggestion = "5% benzoyl peroxide, can use as leave-on or short-contact"
      }
    }
  }
}

export function generateDeterministicRoutine(input: RoutineInput) {
  const { skinType, experience, concerns, goals, time, sensitivities, includeMorning = true, includeEvening = true } = input

  const amSteps: RoutineStep[] = []
  const pmSteps: RoutineStep[] = []

  amSteps.push(makeStep("Gentle cleanser", "cleanser", "Wash away overnight oils without stripping.", "am", 1))
  amSteps.push(makeStep("Moisturizer", "moisturizer", "Lock in hydration for the day.", "am", 10))
  amSteps.push(makeStep("Sunscreen SPF 30+", "sunscreen", "Non-negotiable every morning.", "am", 20))

  pmSteps.push(makeStep("Oil cleanser", "cleanser", "Remove SPF and daily buildup.", "pm", 1))
  pmSteps.push(makeStep("Gentle cleanser", "cleanser", "Clean skin, ready for treatments.", "pm", 2))
  pmSteps.push(makeStep("Moisturizer", "moisturizer", "Repair and nourish overnight.", "pm", 90))

  let amOrder = 5
  let pmOrder = 10
  const primaryGoal = goals[0]

  if (time === "moderate" || time === "full") {
    if (primaryGoal === "hydration") {
      amSteps.splice(1, 0, makeStep("Hydrating toner", "toner", "Prep skin to absorb moisture.", "am", amOrder++))
      pmSteps.splice(2, 0, makeStep("Hyaluronic acid serum", "serum", "Draw moisture deep into skin.", "pm", pmOrder++))
    }
    if (primaryGoal === "brightening") {
      amSteps.splice(1, 0, makeStep("Vitamin C serum", "serum", "Antioxidant protection and glow.", "am", amOrder++))
      pmSteps.splice(2, 0, makeStep("Niacinamide serum", "serum", "Even tone and refine texture.", "pm", pmOrder++))
    }
    if (primaryGoal === "anti-aging") {
      pmSteps.splice(2, 0, makeStep("Retinol treatment", "treatment", "Boost cell turnover overnight.", "pm", pmOrder++))
    }
    if (primaryGoal === "calming") {
      amSteps.splice(1, 0, makeStep("Centella toner", "toner", "Soothe and reduce redness.", "am", amOrder++))
      pmSteps.splice(2, 0, makeStep("Azelaic acid serum", "serum", "Calm inflammation gently.", "pm", pmOrder++))
    }
    if (primaryGoal === "pore-care") {
      pmSteps.splice(2, 0, makeStep("BHA exfoliant", "exfoliant", "Clear pores and prevent clogs.", "pm", pmOrder++))
    }
  }

  if (time === "full") {
    if (concerns.includes("acne") && !sensitivities.includes("acids")) {
      pmSteps.splice(2, 0, makeStep("Benzoyl peroxide spot treatment", "treatment", "Target active blemishes.", "pm", pmOrder++))
    }
    if (concerns.includes("dullness")) {
      pmSteps.splice(2, 0, makeStep("AHA exfoliant", "exfoliant", "Resurface for brighter skin.", "pm", pmOrder++))
    }
    if (skinType === "dry") {
      pmSteps.push(makeStep("Facial oil", "oil", "Seal in moisture while you sleep.", "pm", 95))
    }
  }

  applyExperienceLevel([...amSteps, ...pmSteps], experience)

  if (sensitivities.includes("fragrance")) {
    amSteps.forEach((step) => {
      if (!step.productSuggestion) step.productSuggestion = "Fragrance-free formula recommended"
    })
    pmSteps.forEach((step) => {
      if (!step.productSuggestion) step.productSuggestion = "Fragrance-free formula recommended"
    })
  }

  if (sensitivities.includes("essential-oils")) {
    amSteps.forEach((step) => {
      if (!step.productSuggestion) step.productSuggestion = "Essential-oil-free formula recommended"
    })
    pmSteps.forEach((step) => {
      if (!step.productSuggestion) step.productSuggestion = "Essential-oil-free formula recommended"
    })
  }

  if (sensitivities.includes("acids")) {
    const acidSteps = amSteps.filter((s) => s.category === "exfoliant" || (s.category === "serum" && s.name.toLowerCase().includes("acid")))
    const pmAcidSteps = pmSteps.filter((s) => s.category === "exfoliant" || (s.category === "serum" && s.name.toLowerCase().includes("acid")))
    if (acidSteps.length > 0) {
      acidSteps.forEach((s) => { s.productSuggestion = s.productSuggestion ? `${s.productSuggestion} — gentle version advised` : "Gentle/low-percentage version recommended" })
    }
    if (pmAcidSteps.length > 0) {
      pmAcidSteps.forEach((s) => { s.productSuggestion = s.productSuggestion ? `${s.productSuggestion} — gentle version advised` : "Gentle/low-percentage version recommended" })
    }
  }

  if (sensitivities.includes("retinol")) {
    const retinolSteps = [...amSteps, ...pmSteps].filter((s) => s.name.toLowerCase().includes("retinol"))
    retinolSteps.forEach((s) => {
      s.description = s.description.replace("Boost cell turnover overnight.", "Gentle cell turnover — bakuchiol alternative available.")
      s.productSuggestion = "Bakuchiol alternative recommended if retinol is not tolerated"
    })
  }

  const goalLabel = goals.length > 0 ? `Focus: ${goals.join(", ")}` : "Personalized routine"
  const scheduleParts: string[] = []
  if (includeMorning) scheduleParts.push("AM")
  if (includeEvening) scheduleParts.push("PM")
  const scheduleLabel = scheduleParts.join(" + ")

  const experienceLabel =
    experience === "beginner" ? "gentle" : experience === "advanced" ? "advanced" : "balanced"

  return {
    title: `Your ${skinType}-skin routine`,
    description: scheduleLabel ? `${goalLabel} · ${scheduleLabel} · ${experienceLabel}` : `${goalLabel} · ${experienceLabel}`,
    amSteps: includeMorning ? reorderSteps(amSteps) : [],
    pmSteps: includeEvening ? reorderSteps(pmSteps) : [],
  }
}