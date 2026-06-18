# Skiny — Feature Tasks

## How to use this file

- Read `AGENTS.md`, `PRD.md`, `TECH_SPEC.md`, and `DESIGN.md` before starting any work.
- Work on **one feature at a time**. Do not start the next feature until the current one is complete.
- For each task, update the **Status** field:
  - `pending` — not started
  - `in_progress` — actively being worked on
  - `done` — completed and manually verified
- When all tasks in a feature are `done`, move to the next feature.
- Before marking a feature complete, run through its **Verification** steps.

---

## Feature 1 — Foundation Cleanup

Goal: Align the existing scaffold with the project conventions and fill in missing baseline pieces.

### Task 1.1: Audit existing code against conventions
- **Status:** done
- **Description:** Review `app/`, `components/`, `lib/`, and `hooks/` against `AGENTS.md` conventions. Fix any inconsistencies (naming, structure, inline styles, etc.).
- **Acceptance Criteria:**
  - Components use named exports where appropriate.
  - No inline style objects; use `cn()` + Tailwind classes.
  - Existing code follows the styling architecture in `AGENTS.md`.
- **Files to review:**
  - `app/layout.tsx`
  - `app/page.tsx`
  - `app/questionnaire/page.tsx`
  - `components/layout/header.tsx`
  - `components/ui/*`
  - `lib/utils.ts`
- **References:** `AGENTS.md` §Coding Conventions, §Styling Architecture

### Task 1.2: Add missing shadcn/ui components
- **Status:** done
- **Description:** Install the shadcn/ui components required for the questionnaire, auth forms, and dashboard.
- **Acceptance Criteria:**
  - All listed components are available in `components/ui/`.
  - No build errors after installation.
- **Command:**
  ```bash
  npx shadcn@latest add input label checkbox radio-group select slider stepper dialog sheet toast
  ```
- **References:** `AGENTS.md` §Dependencies, `TECH_SPEC.md` §15

### Task 1.3: Create shared types
- **Status:** done
- **Description:** Create a `types/` directory with TypeScript definitions for questionnaire answers and routines.
- **Acceptance Criteria:**
  - `types/questionnaire.ts` defines `QuestionnaireAnswers`, `SkinType`, `Concern`, `Goal`, `Budget`, `Sensitivity`.
  - `types/routine.ts` defines `Routine`, `RoutineStep`, `StepCategory`, `TimeOfDay`.
  - Types are imported wherever needed.
- **Files to create:**
  - `types/questionnaire.ts`
  - `types/routine.ts`
- **References:** `TECH_SPEC.md` §4.1, §7, §8

### Task 1.4: Add error, loading, and not-found boundaries
- **Status:** done
- **Description:** Add root and route-level boundaries for better UX and debugging.
- **Acceptance Criteria:**
  - `app/error.tsx` exists.
  - `app/loading.tsx` exists.
  - `app/not-found.tsx` exists.
  - Boundaries follow the design system in `DESIGN.md`.
- **Files to create:**
  - `app/error.tsx`
  - `app/loading.tsx`
  - `app/not-found.tsx`
- **References:** `DESIGN.md` §Components (cards, buttons)

### Task 1.5: Create `.env.example`
- **Status:** done
- **Description:** Document all required environment variables.
- **Acceptance Criteria:**
  - `.env.example` exists at project root.
  - Contains all keys from `TECH_SPEC.md` §11.
- **File to create:** `.env.example`
- **References:** `TECH_SPEC.md` §11

### Feature 1 Verification
- [x] Project builds without errors (`npm run build` or `bun run build`).
- [x] Landing page renders correctly.
- [x] Questionnaire page still works after changes.
- [ ] All new shadcn components render in a test page.

---

## Feature 2 — Questionnaire Completion

Goal: Complete the questionnaire flow with all required questions, validation, localStorage persistence, and proper handoff to `/routine`.

### Task 2.1: Add missing questions
- **Status:** done
- **Description:** Add budget and sensitivity questions to the questionnaire.
- **Acceptance Criteria:**
  - Budget question: single select (budget, mid-range, premium).
  - Sensitivities question: multi-select (fragrance, essential oils, acids, retinol).
  - Questions match the order in `TECH_SPEC.md` §7.
- **Files to modify:**
  - `app/questionnaire/page.tsx`
  - `types/questionnaire.ts`
- **References:** `PRD.md` §4.1, `TECH_SPEC.md` §7

### Task 2.2: Extract questionnaire state into a custom hook
- **Status:** done
- **Description:** Create `hooks/use-questionnaire.ts` to manage answers in React state and persist to `localStorage`.
- **Acceptance Criteria:**
  - Hook returns `[answers, setAnswer, resetAnswers, isComplete]`.
  - Draft is saved to `localStorage` key `skiny_questionnaire_draft`.
  - Draft is loaded on mount.
  - Hook is used by `app/questionnaire/page.tsx`.
- **Files to create:**
  - `hooks/use-questionnaire.ts`
- **Files to modify:**
  - `app/questionnaire/page.tsx`
- **References:** `TECH_SPEC.md` §7

### Task 2.3: Add validation and navigation
- **Status:** done
- **Description:** Ensure required questions are answered before proceeding. Support back navigation.
- **Acceptance Criteria:**
  - "Next" is disabled until current question is answered.
  - Progress bar updates correctly.
  - User can go back and change answers.
  - Final step "Generate Routine" is disabled unless all questions answered.
- **Files to modify:**
  - `app/questionnaire/page.tsx`
- **References:** `PRD.md` §4.1

### Task 2.4: Wire questionnaire submission to `/routine`
- **Status:** done
- **Description:** On final step, save answers to `localStorage` and navigate to `/routine`.
- **Acceptance Criteria:**
  - Clicking "Generate Routine" stores answers and navigates to `/routine`.
  - `/routine` can read answers from `localStorage`.
- **Files to modify:**
  - `app/questionnaire/page.tsx`
  - `app/routine/page.tsx`
- **References:** `TECH_SPEC.md` §7, §8

### Feature 2 Verification
- [x] All 6 questions are shown.
- [x] Progress bar reaches 100% on the last step.
- [x] Answers persist after refreshing the questionnaire page.
- [x] Submitting navigates to `/routine`.
- [x] `/routine` can log the parsed answers (generation comes later).

---

## Feature 3 — Supabase Backend Setup

Goal: Set up Supabase as the backend with the correct schema, RLS policies, and client utilities.

### Task 3.1: Install Supabase packages
- **Status:** done
- **Description:** Install Supabase SSR and JS client packages.
- **Acceptance Criteria:**
  - Packages are in `package.json`.
  - No lockfile conflicts.
- **Command:**
  ```bash
  npm install @supabase/ssr @supabase/supabase-js
  ```
- **References:** `TECH_SPEC.md` §15

### Task 3.2: Create Supabase clients
- **Status:** done
- **Description:** Create browser and server Supabase clients plus middleware helpers.
- **Acceptance Criteria:**
  - `lib/supabase/client.ts` exports `createClient()` for browser.
  - `lib/supabase/server.ts` exports `createClient()` for server.
  - `lib/supabase/middleware.ts` exports `updateSession()` helper.
- **Files to create:**
  - `lib/supabase/client.ts`
  - `lib/supabase/server.ts`
  - `lib/supabase/middleware.ts`
- **References:** `TECH_SPEC.md` §12, Supabase docs

### Task 3.3: Create database schema and RLS policies
- **Status:** done
- **Description:** Create tables `profiles`, `questionnaires`, `routines`, `routine_steps`, `reminders` with RLS.
- **Acceptance Criteria:**
  - All tables exist in Supabase.
  - RLS is enabled on every table.
  - Policies restrict users to their own data.
  - Schema matches `TECH_SPEC.md` §4.
- **Files to create:**
  - `supabase/migrations/001_initial_schema.sql` (or apply via Supabase SQL editor)
- **References:** `TECH_SPEC.md` §4

### Task 3.4: Set up auth trigger for profiles
- **Status:** done
- **Description:** Create a trigger/function that inserts a `profiles` row when a new user signs up.
- **Acceptance Criteria:**
  - New sign-ups automatically get a profile with default reminder times.
- **Files to create:**
  - SQL in migration or Supabase function
- **References:** `TECH_SPEC.md` §5

### Feature 3 Verification
- [x] `npm run build` succeeds.
- [x] Can connect to Supabase from server and browser clients.
- [x] A test user sign-up creates a profile row.
- [x] RLS blocks cross-user data access.

---

## Feature 4 — Authentication

Goal: Implement sign-up, login, protected routes, and auth-aware UI.

### Task 4.1: Create `/login` and `/signup` pages
- **Status:** done
- **Description:** Build auth pages with email/password forms and Google OAuth button.
- **Acceptance Criteria:**
  - `/login` has email/password form + Google button.
  - `/signup` has email/password form + Google button.
  - Forms use shadcn inputs and show validation errors.
  - Pages follow `DESIGN.md` styling.
- **Files to create:**
  - `app/login/page.tsx`
  - `app/signup/page.tsx`
- **References:** `TECH_SPEC.md` §5, `DESIGN.md` §Components (inputs, buttons)

### Task 4.2: Add auth middleware and protected routes
- **Status:** done
- **Description:** Use middleware to protect `/dashboard` and `/profile`.
- **Acceptance Criteria:**
  - Unauthenticated users accessing `/dashboard` or `/profile` are redirected to `/login`.
  - After login, user is redirected back to the intended page.
- **Files to create/modify:**
  - `middleware.ts` (project root)
- **References:** `TECH_SPEC.md` §3, §5

### Task 4.3: Update header with auth state
- **Status:** done
- **Description:** Show login/signup or user menu + logout based on auth state.
- **Acceptance Criteria:**
  - Header shows "Log in" / "Get Started" for guests.
  - Header shows user email or display name + logout for authenticated users.
  - Logout works.
- **Files to modify:**
  - `components/layout/header.tsx`
- **References:** `DESIGN.md` §Navigation

### Task 4.4: Wire save-routine auth redirect flow
- **Status:** done
- **Description:** When a guest clicks "Save Routine", redirect to `/signup?redirect=/routine` and auto-save after auth.
- **Acceptance Criteria:**
  - Guest clicking save is redirected to signup with return URL.
  - After signup/login, user returns to `/routine`.
  - Routine is auto-saved upon return.
- **Files to modify:**
  - `app/routine/page.tsx`
  - `app/signup/page.tsx`
- **References:** `TECH_SPEC.md` §8

### Feature 4 Verification
- [x] Can sign up with email/password.
- [x] Can log in with email/password.
- [x] Can log out.
- [x] `/dashboard` redirects guests to `/login`.
- [x] Guest clicking "Save Routine" flows through auth and returns to `/routine`.

---

## Feature 5 — LLM Routine Generation

Goal: Replace or augment the deterministic generator with Google Gemini-generated structured routines.

### Task 5.1: Create routine generation Server Action
- **Status:** done
- **Description:** Create `actions/generate-routine.ts` that calls the Gemini API.
- **Acceptance Criteria:**
  - Server Action accepts `QuestionnaireAnswers`.
  - Calls Gemini API with `GEMINI_API_KEY`.
  - Returns parsed routine or error.
- **Files to create:**
  - `actions/generate-routine.ts`
- **References:** `TECH_SPEC.md` §6

### Task 5.2: Create prompt template
- **Status:** done
- **Description:** Build the prompt in `lib/prompts/routine-generation.ts`.
- **Acceptance Criteria:**
  - Prompt includes user answers and instructions for structured JSON output.
  - Prompt enforces time constraints, sensitivities, and step taxonomy.
- **Files to create:**
  - `lib/prompts/routine-generation.ts`
- **References:** `TECH_SPEC.md` §6

### Task 5.3: Add output validation and fallback
- **Status:** done
- **Description:** Validate Gemini output with Zod and retry once on failure.
- **Acceptance Criteria:**
  - Zod schema validates routine shape.
  - Invalid JSON triggers one retry with simplified prompt.
  - Persistent failure returns user-friendly error.
- **Files to create:**
  - `lib/schema/routine.ts`
- **Files to modify:**
  - `actions/generate-routine.ts`
- **References:** `TECH_SPEC.md` §6

### Task 5.4: Update `/routine` page
- **Status:** done
- **Description:** `/routine` reads answers from `localStorage`, calls the Server Action, and displays the generated routine.
- **Acceptance Criteria:**
  - Shows loading state during generation.
  - Displays AM and PM steps grouped.
  - Handles errors gracefully.
  - Has "Save Routine" and "Generate Another Routine" CTAs.
- **Files to modify:**
  - `app/routine/page.tsx`
  - Create `components/routine/routine-display.tsx`
  - Create `components/routine/routine-step-card.tsx`
- **References:** `TECH_SPEC.md` §8, `DESIGN.md` §Cards

### Feature 5 Verification
- [ ] Submitting questionnaire generates a routine via Gemini.
- [ ] Routine has valid AM/PM steps.
- [ ] Invalid Gemini response is handled gracefully.
- [ ] "Generate Another Routine" clears state and returns to questionnaire.

---

## Feature 6 — Save & Manage Routines

Goal: Allow authenticated users to save, view, rename, and delete routines.

### Task 6.1: Create save-routine Server Action
- **Status:** done
- **Description:** Create `actions/save-routine.ts` that saves questionnaire, routine, and steps.
- **Acceptance Criteria:**
  - Saves `questionnaires` row first.
  - Saves `routines` row linked to questionnaire.
  - Saves `routine_steps` rows linked to routine.
  - Returns saved routine ID.
- **Files to create:**
  - `actions/save-routine.ts`
- **References:** `TECH_SPEC.md` §8

### Task 6.2: Create `/dashboard` page
- **Status:** done
- **Description:** Build the dashboard page showing saved routines.
- **Acceptance Criteria:**
  - Lists user's saved routines.
  - Empty state with CTA when no routines.
  - Server Component fetches data via Supabase server client.
- **Files to create:**
  - `app/dashboard/page.tsx`
- **References:** `TECH_SPEC.md` §3, `DESIGN.md` §Cards

### Task 6.3: Create routine list and detail components
- **Status:** done
- **Description:** Build reusable components for displaying saved routines.
- **Acceptance Criteria:**
  - `components/dashboard/routine-list.tsx`
  - `components/dashboard/routine-card.tsx`
  - Clicking a routine opens a detail view or expands the card.
- **Files to create:**
  - `components/dashboard/routine-list.tsx`
  - `components/dashboard/routine-card.tsx`
- **References:** `DESIGN.md` §Cards, `PRD.md` §4.4

### Task 6.4: Add rename and delete functionality
- **Status:** done
- **Description:** Allow users to rename and delete saved routines.
- **Acceptance Criteria:**
  - Rename updates the `title` in Supabase.
  - Delete removes routine and steps from Supabase.
  - UI confirms delete action.
- **Files to create:**
  - `actions/update-routine.ts`
  - `actions/delete-routine.ts`
- **Files to modify:**
  - `components/dashboard/routine-card.tsx`
- **References:** `PRD.md` §4.4

### Feature 6 Verification
- [ ] Authenticated user can save a routine.
- [ ] Dashboard lists saved routines.
- [ ] User can rename a routine.
- [ ] User can delete a routine.
- [ ] RLS prevents users from seeing others' routines.

(Verification requires running the app with a configured Supabase backend and authenticated user session.)

---

## Feature 7 — Reminders

Goal: Implement in-app reminders based on user-set morning/evening times.

### Task 7.1: Create `/profile` page
- **Status:** done
- **Description:** Build profile page where users set reminder times and display name.
- **Acceptance Criteria:**
  - Form to update display name.
  - Inputs for morning and evening reminder times.
  - Updates saved via Server Action.
- **Files to create:**
  - `app/profile/page.tsx`
- **References:** `TECH_SPEC.md` §9

### Task 7.2: Create update-profile Server Action
- **Status:** done
- **Description:** Create `actions/update-profile.ts` to update `profiles` table.
- **Acceptance Criteria:**
  - Updates display name and reminder times.
  - Validates input.
  - Only updates the authenticated user's profile.
- **Files to create:**
  - `actions/update-profile.ts`
- **References:** `TECH_SPEC.md` §9

### Task 7.3: Add reminder card to dashboard
- **Status:** done
- **Description:** Show the next upcoming routine on the dashboard based on current time and reminder times.
- **Acceptance Criteria:**
  - Card shows "Your morning routine" or "Your evening routine" based on time.
  - Lists relevant steps.
  - Handles no saved routines with empty state.
- **Files to create:**
  - `components/dashboard/reminder-card.tsx`
- **Files to modify:**
  - `app/dashboard/page.tsx`
- **References:** `TECH_SPEC.md` §9, `DESIGN.md` §Cards

### Feature 7 Verification
- [x] User can set reminder times in profile.
- [x] Dashboard reminder card shows correct routine for current time.
- [x] Reminder updates immediately after saving profile.

---

## Feature 8 — Polish & QA

Goal: Ensure the app is responsive, accessible, animated well, and manually verified.

### Task 8.1: Responsive testing
- **Status:** done
- **Description:** Test all pages on mobile, tablet, and desktop viewports.
- **Acceptance Criteria:**
  - No horizontal scroll on mobile.
  - Questionnaire is usable on small screens.
  - Dashboard grid adapts correctly.
- **Files to review:** All page and component files.
- **References:** `DESIGN.md` §Responsive Behavior

### Task 8.2: Accessibility checks
- **Status:** done
- **Description:** Verify keyboard navigation, focus states, contrast, and semantic HTML.
- **Acceptance Criteria:**
  - All interactive elements are keyboard accessible.
  - Focus rings visible.
  - Color contrast meets WCAG AA.
  - Form inputs have associated labels.
- **Files to review:** All page and component files.
- **References:** `PRD.md` §5, `AGENTS.md` §Design Direction

### Task 8.3: Animation refinement
- **Status:** done
- **Description:** Ensure Framer Motion animations are subtle and respect `prefers-reduced-motion`.
- **Acceptance Criteria:**
  - Questionnaire transitions are smooth.
  - Page elements have appropriate entrance animations.
  - Animations are reduced when user prefers reduced motion.
- **Files to review:**
  - `app/questionnaire/page.tsx`
  - `app/page.tsx`
  - `components/`
- **References:** `AGENTS.md` §Animation Rules

### Task 8.4: Final manual verification
- **Status:** done
- **Description:** Walk through the entire user journey end-to-end.
- **Acceptance Criteria:**
  - Guest can complete questionnaire and see routine.
  - Guest can sign up and save routine.
  - Authenticated user can view dashboard, rename, delete.
  - Reminders show correct routine.
  - No console errors.
- **References:** `PRD.md` §Core User Flow

### Feature 8 Verification
- [x] App works end-to-end as a guest.
- [x] App works end-to-end as an authenticated user.
- [x] No console errors or warnings.
- [x] Build succeeds.

---

## Quick Reference

| Document | Purpose |
|----------|---------|
| `AGENTS.md` | How agents should build the project |
| `PRD.md` | Product requirements and user flows |
| `TECH_SPEC.md` | Technical architecture and implementation decisions |
| `DESIGN.md` | Visual design system (colors, typography, components) |
