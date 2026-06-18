export type StepCategory =
  | "cleanser"
  | "toner"
  | "serum"
  | "moisturizer"
  | "sunscreen"
  | "exfoliant"
  | "mask"
  | "eye-cream"
  | "treatment"
  | "oil"

export type TimeOfDay = "am" | "pm" | "both"

export interface RoutineStep {
  name: string
  category: StepCategory
  description: string
  productSuggestion?: string
  timeOfDay: TimeOfDay
  order: number
}

export interface Routine {
  id?: string
  title: string
  description?: string
  amSteps: RoutineStep[]
  pmSteps: RoutineStep[]
  createdAt?: string
  updatedAt?: string
}