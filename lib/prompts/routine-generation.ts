import type { QuestionnaireAnswers } from "@/types/questionnaire"

export function buildRoutinePrompt(answers: QuestionnaireAnswers): string {
  const timeBudget =
    answers.timeAvailable.minutesPerSession <= 3
      ? "minimal (2-3 minutes)"
      : answers.timeAvailable.minutesPerSession <= 7
        ? "moderate (5-7 minutes)"
        : "full (10+ minutes)"

  const morningAvailable = answers.timeAvailable.morning
  const eveningAvailable = answers.timeAvailable.evening
  const sessionLabel = morningAvailable && eveningAvailable
    ? "AM and PM"
    : morningAvailable
      ? "AM only"
      : "PM only"

  const formattedAnswers = `
Skin type: ${answers.skinType ?? "unknown"}
Experience level: ${answers.experienceLevel ?? "beginner"}
Concerns: ${answers.concerns.length > 0 ? answers.concerns.join(", ") : "none specified"}
Goals: ${answers.goals.length > 0 ? answers.goals.join(", ") : "general skincare"}
Time available: ${timeBudget}
Session schedule: ${sessionLabel} (${answers.timeAvailable.minutesPerSession} minutes per session)
Budget: ${answers.budget ?? "mid-range"}
Sensitivities: ${answers.sensitivities.length > 0 ? answers.sensitivities.join(", ") : "none"}
`.trim()

  const morningSection = morningAvailable
    ? `
Return an "am_steps" array with the morning routine.`
    : `
Do NOT include an "am_steps" array (set it to []) — the user does not do a morning routine.`

  const eveningSection = eveningAvailable
    ? `
Return a "pm_steps" array with the evening routine.`
    : `
Do NOT include a "pm_steps" array (set it to []) — the user does not do an evening routine.`

  return `You are a licensed esthetician and skincare expert. Based on the user's answers, generate a personalized skincare routine.

User answers:
${formattedAnswers}
${morningSection}
${eveningSection}

Return ONLY a valid JSON object with no markdown formatting, no code fences, no extra text. The JSON must follow this exact structure:

{
  "title": "Short descriptive routine name",
  "description": "One-sentence summary of the routine approach",
  "am_steps": [
    {
      "name": "Step name",
      "category": "cleanser|toner|serum|moisturizer|sunscreen|exfoliant|mask|eye-cream|treatment|oil",
      "description": "Brief actionable instruction for this step",
      "product_suggestion": "Optional product type or ingredient recommendation",
      "time_of_day": "am"
    }
  ],
  "pm_steps": [
    {
      "name": "Step name",
      "category": "cleanser|toner|serum|moisturizer|sunscreen|exfoliant|mask|eye-cream|treatment|oil",
      "description": "Brief actionable instruction for this step",
      "product_suggestion": "Optional product type or ingredient recommendation",
      "time_of_day": "pm"
    }
  ]
}

Critical rules:
- Every step MUST have a valid category from the allowed list.
- Order steps correctly for skincare efficacy (cleanse → treat → moisturize → protect).
- Match the number of steps to the user's available time per session.
- NEVER recommend ingredients the user is sensitive to.
- If the user has sensitive skin, avoid harsh actives and prioritize calming ingredients.
- For ${answers.budget ?? "mid-range"} budget, suggest products in that price tier.
- Keep descriptions concise (one sentence max) and actionable.`
}

export function buildSimplifiedPrompt(answers: QuestionnaireAnswers): string {
  return `Generate a skincare routine as JSON. User: skin=${answers.skinType}, concerns=${answers.concerns.join(",")}, goals=${answers.goals.join(",")}, time=${answers.timeAvailable.minutesPerSession}min, budget=${answers.budget}, sensitivities=${answers.sensitivities.join(",")}.

Return ONLY: {"title":"...","description":"...","am_steps":[{"name":"...","category":"cleanser|toner|serum|moisturizer|sunscreen|exfoliant|mask|eye-cream|treatment|oil","description":"...","product_suggestion":"...","time_of_day":"am"}],"pm_steps":[...]}`
}
