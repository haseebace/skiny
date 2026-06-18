export type SkinType = "dry" | "oily" | "combination" | "sensitive" | "normal"

export type Concern =
  | "acne"
  | "aging"
  | "dark-spots"
  | "redness"
  | "blackheads"
  | "dullness"

export type Goal =
  | "hydration"
  | "brightening"
  | "anti-aging"
  | "calming"
  | "pore-care"

export type TimeBudget = "minimal" | "moderate" | "full"

export type Budget = "budget" | "mid-range" | "premium"

export type ExperienceLevel = "beginner" | "intermediate" | "advanced"

export type Sensitivity =
  | "fragrance"
  | "essential-oils"
  | "acids"
  | "retinol"

export interface QuestionnaireAnswers {
  skinType: SkinType | null
  experienceLevel: ExperienceLevel | null
  concerns: Concern[]
  goals: Goal[]
  timeAvailable: {
    morning: boolean
    evening: boolean
    minutesPerSession: number
  }
  budget: Budget | null
  sensitivities: Sensitivity[]
}

export interface QuestionnaireDraft
  extends Omit<QuestionnaireAnswers, "timeAvailable"> {
  timeMorning: boolean
  timeEvening: boolean
  timeMinutes: number
}

export interface QuestionStep {
  id: string
  title: string
  field: string
}

export interface QuestionOption<T extends string = string> {
  value: T
  label: string
  description?: string
}

export const SKIN_TYPE_OPTIONS: QuestionOption<SkinType>[] = [
  { value: "dry", label: "Dry", description: "Tight, flaky, or rough texture" },
  { value: "oily", label: "Oily", description: "Shiny, especially in the T-zone" },
  { value: "combination", label: "Combination", description: "Oily T-zone, dry cheeks" },
  { value: "sensitive", label: "Sensitive", description: "Reacts easily, redness or stinging" },
  { value: "normal", label: "Normal", description: "Balanced, few issues" },
]

export const CONCERN_OPTIONS: QuestionOption<Concern>[] = [
  { value: "acne", label: "Acne / breakouts" },
  { value: "aging", label: "Fine lines / aging" },
  { value: "dark-spots", label: "Dark spots" },
  { value: "redness", label: "Redness" },
  { value: "blackheads", label: "Blackheads" },
  { value: "dullness", label: "Dullness" },
]

export const GOAL_OPTIONS: QuestionOption<Goal>[] = [
  { value: "hydration", label: "Hydration", description: "Plump, comfortable skin" },
  { value: "brightening", label: "Brightening", description: "Even tone and glow" },
  { value: "anti-aging", label: "Anti-aging", description: "Smooth texture and firmness" },
  { value: "calming", label: "Calming", description: "Less redness and irritation" },
  { value: "pore-care", label: "Pore care", description: "Clearer, refined pores" },
]

export const TIME_OPTIONS: QuestionOption<TimeBudget>[] = [
  { value: "minimal", label: "2–3 minutes", description: "Cleanse, moisturize, SPF" },
  { value: "moderate", label: "5–7 minutes", description: "A few targeted steps" },
  { value: "full", label: "10+ minutes", description: "Full ritual with treatments" },
]

export const BUDGET_OPTIONS: QuestionOption<Budget>[] = [
  { value: "budget", label: "Budget-friendly", description: "Affordable drugstore products" },
  { value: "mid-range", label: "Mid-range", description: "Quality without the premium price" },
  { value: "premium", label: "Premium", description: "Investment-level skincare" },
]

export const SENSITIVITY_OPTIONS: QuestionOption<Sensitivity>[] = [
  { value: "fragrance", label: "Fragrance" },
  { value: "essential-oils", label: "Essential oils" },
  { value: "acids", label: "Acids (AHA/BHA)" },
  { value: "retinol", label: "Retinol" },
]

export const EXPERIENCE_LEVEL_OPTIONS: QuestionOption<ExperienceLevel>[] = [
  {
    value: "beginner",
    label: "Beginner",
    description: "New to skincare — keep it gentle and simple",
  },
  {
    value: "intermediate",
    label: "Intermediate",
    description: "Comfortable with the basics and most actives",
  },
  {
    value: "advanced",
    label: "Advanced",
    description: "Experienced with strong actives and multi-step routines",
  },
]