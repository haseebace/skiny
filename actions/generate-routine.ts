"use server"

import type { QuestionnaireAnswers } from "@/types/questionnaire"
import type { Routine } from "@/types/routine"
import { buildRoutinePrompt, buildSimplifiedPrompt } from "@/lib/prompts/routine-generation"
import { geminiRoutineSchema, transformToRoutine } from "@/lib/schema/routine"

const GEMINI_MODEL = "gemini-2.0-flash"
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`

export interface GenerateRoutineResult {
  routine: Routine | null
  error: string | null
}

function extractJson(text: string): string {
  const cleaned = text.replace(/```(?:json)?\s*/g, "").replace(/```/g, "").trim()
  const start = cleaned.indexOf("{")
  const end = cleaned.lastIndexOf("}")
  if (start === -1 || end === -1) return cleaned
  return cleaned.slice(start, end + 1)
}

async function callGemini(prompt: string): Promise<Routine> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set")
  }

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        maxOutputTokens: 2048,
      },
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Gemini API error (${response.status}): ${text}`)
  }

  const data = await response.json()
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

  if (!rawText) {
    throw new Error("Gemini returned an empty response")
  }

  const jsonText = extractJson(rawText)
  let parsed: unknown

  try {
    parsed = JSON.parse(jsonText)
  } catch {
    throw new Error("Gemini response was not valid JSON")
  }

  const result = geminiRoutineSchema.safeParse(parsed)

  if (!result.success) {
    throw new Error(`Routine validation failed: ${result.error.message}`)
  }

  return transformToRoutine(result.data)
}

export async function generateRoutine(answers: QuestionnaireAnswers): Promise<GenerateRoutineResult> {
  try {
    const prompt = buildRoutinePrompt(answers)
    const routine = await callGemini(prompt)
    return { routine, error: null }
  } catch (firstError) {
    console.error("Gemini failed:", firstError)

    const message = firstError instanceof Error ? firstError.message : ""
    if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
      return {
        routine: null,
        error: "Gemini API quota exceeded. Using standard routine generator.",
      }
    }

    try {
      const simplifiedPrompt = buildSimplifiedPrompt(answers)
      const routine = await callGemini(simplifiedPrompt)
      return { routine, error: null }
    } catch {
      return {
        routine: null,
        error: "We couldn't generate your routine right now. Please try again in a moment.",
      }
    }
  }
}
