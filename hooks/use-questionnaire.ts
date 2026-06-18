"use client"

import { useState, useEffect, useCallback } from "react"

import type {
  SkinType,
  Concern,
  Goal,
  Budget,
  ExperienceLevel,
  Sensitivity,
  QuestionnaireAnswers,
} from "@/types/questionnaire"
import {
  defaultAnswers,
  loadDraft,
  saveDraft,
  STORAGE_KEY,
} from "@/lib/questionnaire-storage"

export function useQuestionnaire() {
  const [answers, setAnswers] = useState<QuestionnaireAnswers>(defaultAnswers)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setAnswers(loadDraft())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) {
      saveDraft(answers)
    }
  }, [answers, loaded])

  const setSkinType = useCallback((value: SkinType) => {
    setAnswers((prev) => ({ ...prev, skinType: value }))
  }, [])

  const setExperienceLevel = useCallback((value: ExperienceLevel) => {
    setAnswers((prev) => ({ ...prev, experienceLevel: value }))
  }, [])

  const toggleConcern = useCallback((concern: Concern) => {
    setAnswers((prev) => ({
      ...prev,
      concerns: prev.concerns.includes(concern)
        ? prev.concerns.filter((c) => c !== concern)
        : [...prev.concerns, concern],
    }))
  }, [])

  const toggleGoal = useCallback((goal: Goal) => {
    setAnswers((prev) => ({
      ...prev,
      goals: prev.goals.includes(goal)
        ? prev.goals.filter((g) => g !== goal)
        : [...prev.goals, goal],
    }))
  }, [])

  const setTimeMorning = useCallback((morning: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      timeAvailable: { ...prev.timeAvailable, morning },
    }))
  }, [])

  const setTimeEvening = useCallback((evening: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      timeAvailable: { ...prev.timeAvailable, evening },
    }))
  }, [])

  const setTimeMinutes = useCallback((minutesPerSession: number) => {
    setAnswers((prev) => ({
      ...prev,
      timeAvailable: { ...prev.timeAvailable, minutesPerSession },
    }))
  }, [])

  const setBudget = useCallback((value: Budget) => {
    setAnswers((prev) => ({ ...prev, budget: value }))
  }, [])

  const toggleSensitivity = useCallback((sensitivity: Sensitivity) => {
    setAnswers((prev) => ({
      ...prev,
      sensitivities: prev.sensitivities.includes(sensitivity)
        ? prev.sensitivities.filter((s) => s !== sensitivity)
        : [...prev.sensitivities, sensitivity],
    }))
  }, [])

  const resetAnswers = useCallback(() => {
    setAnswers(defaultAnswers)
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  const isComplete =
    answers.skinType !== null &&
    answers.experienceLevel !== null &&
    answers.concerns.length > 0 &&
    answers.goals.length > 0 &&
    (answers.timeAvailable.morning || answers.timeAvailable.evening) &&
    answers.budget !== null &&
    answers.sensitivities.length > 0

  return {
    answers,
    loaded,
    setSkinType,
    setExperienceLevel,
    toggleConcern,
    toggleGoal,
    setTimeMorning,
    setTimeEvening,
    setTimeMinutes,
    setBudget,
    toggleSensitivity,
    resetAnswers,
    isComplete,
  }
}