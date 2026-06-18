# Skiny — Product Requirements Document

## 1. Overview

Skiny is a web app that helps users generate personalized skincare routines based on their skin profile, concerns, goals, and lifestyle.

### Core User Flow

1. **Onboarding / Landing** — User learns what Skiny does and starts the questionnaire.
2. **Questionnaire** — User answers questions about skin type, concerns, goals, available time, budget, and sensitivities.
3. **Routine Generation** — Skiny generates a custom AM/PM skincare routine from the answers.
4. **Routine Review** — User views the generated routine with step-by-step guidance.
5. **Save & Profile** — Authenticated users can save routines, rename them, and view them later.
6. **Reminders** — Skiny reminds users to do the routine they have time for, based on their schedule.

### Value Proposition

- Reduce decision fatigue around skincare.
- Deliver routines that fit the user's actual time and lifestyle.
- Keep routines saved and actionable with gentle reminders.

---

## 2. Goals & Success Metrics

### Goals

- Let any visitor complete a questionnaire and receive a routine in under 5 minutes.
- Make saved routines easy to view, rename, and delete.
- Deliver reminders that feel helpful, not spammy.

### Success Metrics

- Questionnaire completion rate.
- Routine save rate (for authenticated users).
- Return rate for reminders / saved routines.
- Time from landing to generated routine.

---

## 3. Target Users

- People who want a simple, personalized skincare routine.
- Users overwhelmed by product choice and conflicting advice.
- People with limited time who need routines matched to their schedule.
- Beginners who don't know where to start with skincare.

---

## 4. Feature Requirements

### 4.1 Questionnaire

- Multi-step questionnaire with clear progress indication.
- Questions cover:
  - **Skin type:** dry, oily, combination, sensitive, normal.
  - **Primary concerns:** acne, aging, dark spots, redness, blackheads, dullness, etc.
  - **Goals:** hydration, brightening, anti-aging, calming, pore care, etc.
  - **Time available:** morning, evening, or both; approximate minutes per session.
  - **Budget or product preference:** if relevant to product suggestions.
  - **Allergies / sensitivities:** fragrance, essential oils, acids, retinol, etc.
- Answers are collected into a structured response object.
- User can navigate back to previous steps.
- Validation ensures required questions are answered before proceeding.

### 4.2 Routine Generation

- Generate a routine from questionnaire answers.
- A routine is a structured list of steps (e.g., cleanser, toner, serum, moisturizer, sunscreen).
- Each step includes:
  - Name
  - Description / instructions
  - Category
  - Time of day tag (AM / PM / both)
  - Optional product suggestions
- Generation logic must be testable and separate from the UI.
- Default to deterministic, rule-based generation.
- Optional LLM-based generation for experimentation (see section 8).

### 4.3 Display Generated Routine

- Show the routine in a clean, scannable layout.
- Group steps by AM and PM.
- Include step descriptions and optional product suggestions.
- Allow user to regenerate or start over.
- Provide a clear CTA to save the routine (authenticated users) or sign up to save (guests).

### 4.4 Save Routines

- Authenticated users can save generated routines to their profile.
- Saved routines are stored in Supabase and tied to the user's account.
- Users can:
  - View saved routines.
  - Rename routines.
  - Delete routines.
- Guest users see a prompt to sign up/log in to save.

### 4.5 Authentication & Profiles

- Email/password authentication via Supabase Auth.
- User profile extends `auth.users`.
- Profiles created automatically on sign-up.
- Users can view and manage their account from a profile page.

### 4.6 Notifications / Reminders

- Notify users to do the skincare routine they have time for.
- Personalize reminders based on the available-time data from the questionnaire.
- Start simple:
  - In-app reminder cards/sections on the dashboard.
  - Optional "routine due" status.
- Later phases may extend to email or push notifications.

---

## 5. Non-Functional Requirements

- **Performance:** Pages load in under 2 seconds on 4G.
- **Accessibility:** WCAG 2.1 AA compliance — proper contrast, focus states, semantic HTML, keyboard navigation.
- **Mobile-first:** Questionnaire and routine views must feel great on phones.
- **Security:** Never expose secrets. Use Row Level Security in Supabase.
- **Privacy:** User data belongs to the user; no training on user data.
- **Maintainability:** Reusable components, clear types, isolated business logic.

---

## 6. Database Overview

Supabase PostgreSQL with Row Level Security (RLS).

Suggested starting schema:

- `profiles` — extends `auth.users` with display name and preferences.
- `questionnaires` — stores user answers.
- `routines` — generated and saved routines.
- `routine_steps` — individual steps linked to a routine.
- `reminders` — scheduled reminders per user.

Exact column definitions, relationships, and migrations are defined during implementation.

---

## 7. Release Phases / Roadmap

### Phase 1 — Foundation
- Project scaffold
- Design tokens + base layout
- Tailwind + shadcn/ui setup
- Supabase project setup

### Phase 2 — Questionnaire
- Multi-step questionnaire UI
- Answer collection and validation
- Progress indicator

### Phase 3 — Routine Generation
- Deterministic routine generator
- Routine display page
- Regenerate / start over flow

### Phase 4 — Auth & Profiles
- Supabase auth (email/password)
- Profile creation
- Protected routes

### Phase 5 — Save & Manage Routines
- Save generated routines
- View, rename, delete saved routines
- Dashboard / profile routine list

### Phase 6 — Reminders
- In-app reminder cards
- Time-based reminder logic
- Later: email / push notifications

---

## 8. LLM Integration (Optional)

An LLM is **not required** for the MVP. Routine generation starts as deterministic rule-based logic.

If experimenting with AI-generated routines, use a free/trial provider. See `AGENTS.md` for the recommended providers, integration approach, and environment variables.

---

## 9. Open Questions

- Should product suggestions include affiliate or merchant links in a future phase?
- Should users be able to share routines publicly?
- Should reminders support push notifications or stay in-app only?
- What is the exact routine step taxonomy (categories, AM/PM tags, etc.)?
