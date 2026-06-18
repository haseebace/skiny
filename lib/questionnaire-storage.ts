import type { QuestionnaireAnswers } from "@/types/questionnaire"

export const STORAGE_KEY = "skiny_questionnaire_draft"

export const defaultAnswers: QuestionnaireAnswers = {
  skinType: null,
  concerns: [],
  goals: [],
  timeAvailable: { morning: true, evening: true, minutesPerSession: 10 },
  budget: null,
  sensitivities: [],
  experienceLevel: null,
}

export function loadDraft(): QuestionnaireAnswers {
  if (typeof window === "undefined") return defaultAnswers
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      return { ...defaultAnswers, ...parsed }
    }
  } catch {
    // ignore parse errors
  }
  return defaultAnswers
}

export function saveDraft(answers: QuestionnaireAnswers) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(answers))
  } catch {
    // ignore storage errors
  }
}