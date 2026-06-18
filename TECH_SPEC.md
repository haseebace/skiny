# Skiny — Technical Specification

## 1. Overview

This document captures the technical architecture and implementation decisions for Skiny. It is the engineering source of truth for AI agents working on the project.

For product requirements, see `PRD.md`.  
For agent conventions, see `AGENTS.md`.  
For visual design tokens, see `DESIGN.md`.

---

## 2. Architecture Decisions

| Decision           | Choice                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------- |
| Framework          | Next.js 15+ App Router                                                                  |
| Language           | TypeScript                                                                              |
| Styling            | Tailwind CSS + shadcn/ui                                                                |
| Backend/Database   | Supabase (cloud project)                                                                |
| Auth               | Supabase Email/password (auto-confirm) + Google OAuth                                   |
| Animations         | Framer Motion                                                                           |
| Icons              | lucide-animated (https://lucide-animated.com/) (eg npx shadcn add @lucide-animated/box) |
| Routine Generation | Google Gemini API with structured JSON output                                           |
| State Management   | React hooks + localStorage for questionnaire; Server Actions for data mutations         |
| Testing            | Manual verification only for MVP                                                        |
| Deployment         | Deferred — focus on local development first                                             |

### Rendering Strategy

- Use **Server Components** by default.
- Use **Client Components** only for:
  - Forms and interactive inputs
  - Framer Motion animations
  - localStorage access
  - Real-time UI state
- Use **Server Actions** for all Supabase mutations.

---

## 3. Route Map

| Route            | Purpose                       | Type                              |
| ---------------- | ----------------------------- | --------------------------------- |
| `/`              | Landing page with hero CTA    | Server Component                  |
| `/questionnaire` | Multi-step questionnaire      | Client Component                  |
| `/routine`       | Generated routine display     | Client Component                  |
| `/dashboard`     | Saved routines + reminders    | Server Component (auth-protected) |
| `/login`         | Sign in                       | Client Component                  |
| `/signup`        | Sign up                       | Client Component                  |
| `/profile`       | User profile + reminder times | Server Component (auth-protected) |

### Auth Protection

- `/dashboard` and `/profile` require authentication.
- If an unauthenticated user tries to save a routine, show a prompt to sign up/log in.

---

## 4. Data Model

Supabase PostgreSQL with Row Level Security (RLS) enabled on all tables.

### 4.1 Tables

#### `profiles`

Extends `auth.users`.

```sql
id uuid primary key references auth.users(id) on delete cascade
display_name text
created_at timestamptz default now()
updated_at timestamptz default now()
morning_reminder_time time default '08:00'
evening_reminder_time time default '20:00'
```

#### `questionnaires`

Stores questionnaire answers. Saved when a routine is saved, or explicitly by authenticated users.

```sql
id uuid primary key default gen_random_uuid()
user_id uuid references profiles(id) on delete cascade
answers jsonb not null
created_at timestamptz default now()
```

`answers` schema:

```json
{
  "skin_type": "dry | oily | combination | sensitive | normal",
  "concerns": ["acne", "aging", "dark_spots", ...],
  "goals": ["hydration", "brightening", ...],
  "time_available": {
    "morning": true,
    "evening": true,
    "minutes_per_session": 10
  },
  "budget": "budget | mid_range | premium",
  "sensitivities": ["fragrance", "essential_oils", "acids", "retinol"]
}
```

#### `routines`

Generated and saved routines.

```sql
id uuid primary key default gen_random_uuid()
user_id uuid references profiles(id) on delete cascade
questionnaire_id uuid references questionnaires(id) on delete set null
title text not null
description text
created_at timestamptz default now()
updated_at timestamptz default now()
```

#### `routine_steps`

Individual steps linked to a routine.

```sql
id uuid primary key default gen_random_uuid()
routine_id uuid references routines(id) on delete cascade
name text not null
category text not null
description text
product_suggestion text
time_of_day text not null check (time_of_day in ('am', 'pm', 'both'))
"order" integer not null default 0
created_at timestamptz default now()
```

Allowed `category` values:

- `cleanser`
- `toner`
- `serum`
- `moisturizer`
- `sunscreen`
- `exfoliant`
- `mask`
- `eye_cream`
- `treatment`
- `oil`

#### `reminders`

Scheduled reminders per user (reserved for future use; MVP uses profile times only).

```sql
id uuid primary key default gen_random_uuid()
user_id uuid references profiles(id) on delete cascade
routine_id uuid references routines(id) on delete cascade
reminder_time timestamptz
is_completed boolean default false
created_at timestamptz default now()
```

### 4.2 RLS Policies

All tables have RLS enabled. Users can only read/write their own rows.

Example policy pattern:

```sql
-- profiles
create policy "Users can read own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

-- routines
create policy "Users can CRUD own routines"
  on routines for all
  using (auth.uid() = user_id);

-- routine_steps
create policy "Users can CRUD steps of own routines"
  on routine_steps for all
  using (
    exists (
      select 1 from routines
      where routines.id = routine_steps.routine_id
      and routines.user_id = auth.uid()
    )
  );
```

---

## 5. Authentication

### Methods

1. **Email/password** — auto-confirm enabled for faster testing.
2. **Google OAuth** — via Supabase Auth.

### Flow

- User can complete questionnaire and see routine as a guest.
- When the user clicks "Save Routine":
  - If authenticated, save directly.
  - If guest, redirect to `/signup` with a return URL, then save after signup/login.

### Profile Creation

- A `profiles` row is created automatically via Supabase trigger on `auth.users` insert.
- Default reminder times: morning `08:00`, evening `20:00`.

---

## 6. Routine Generation

### Provider

- **Primary:** Google Gemini API (free tier).
- **Model:** `gemini-1.5-flash` or later stable flash model.

### Flow

1. `/routine` page reads questionnaire answers from `localStorage`.
2. Call Server Action `generateRoutine(answers)`.
3. Server Action builds a prompt and calls Gemini API.
4. Parse response as structured JSON.
5. Validate against routine schema.
6. Return routine to client.
7. Display routine on `/routine`.

### Prompt Strategy

The prompt must instruct the model to return **only valid JSON** with no markdown formatting.

Prompt template:

```text
You are a skincare expert. Based on the user's answers, generate a personalized AM/PM skincare routine.

User answers:
{answers}

Return ONLY a JSON object in this exact structure:
{
  "title": "Short routine name",
  "description": "One-sentence summary",
  "am_steps": [
    {
      "name": "Step name",
      "category": "cleanser|toner|serum|moisturizer|sunscreen|exfoliant|mask|eye_cream|treatment|oil",
      "description": "What to do",
      "product_suggestion": "Optional product type suggestion",
      "time_of_day": "am"
    }
  ],
  "pm_steps": [
    { ...time_of_day: "pm"... }
  ]
}

Rules:
- Match steps to the user's available time ({minutes_per_session} minutes per session).
- Avoid ingredients the user is sensitive to.
- Order steps correctly for skincare efficacy.
- Keep descriptions concise and actionable.
```

### Fallback

If Gemini fails or returns invalid JSON:

1. Retry once with a simplified prompt.
2. If still failing, return a friendly error message and suggest the user try again.
3. Do not show a broken routine.

### Validation

Server Action validates:

- `title` is a non-empty string.
- `am_steps` and `pm_steps` are arrays.
- Each step has `name`, `category`, `description`, `time_of_day`.
- `category` is in the allowed list.
- `time_of_day` matches the array it belongs to.

---

## 7. Questionnaire Flow

### UX

- One question per step.
- Progress bar at the top.
- Next/Back navigation.
- Smooth Framer Motion transitions between steps.
- Required questions must be answered before proceeding.

### State Management

- Answers stored in React state during the flow.
- Persisted to `localStorage` under key `skiny_questionnaire_draft`.
- `/routine` reads from `localStorage` to generate the routine.

### Questions (MVP)

1. **Skin type** — single select: dry, oily, combination, sensitive, normal.
2. **Primary concerns** — multi-select: acne, aging, dark spots, redness, blackheads, dullness.
3. **Goals** — multi-select: hydration, brightening, anti-aging, calming, pore care.
4. **Time available** — morning/evening toggles + minutes per session slider.
5. **Budget** — single select: budget, mid-range, premium.
6. **Sensitivities** — multi-select: fragrance, essential oils, acids, retinol.

### Submission

- On the final step, clicking "Generate Routine" stores answers in `localStorage` and navigates to `/routine`.

---

## 8. Routine Display & Save Flow

### `/routine` Page

- Reads answers from `localStorage`.
- Calls `generateRoutine` Server Action.
- Shows loading state while generating.
- Displays:
  - Routine title and description.
  - AM steps grouped together.
  - PM steps grouped together.
  - Each step: name, description, category badge, optional product suggestion.
- CTA buttons:
  - "Save Routine" (auth required)
  - "Generate Another Routine" (clears and goes back to `/questionnaire`)

### Save Flow

1. User clicks "Save Routine".
2. If authenticated:
   - Call Server Action `saveRoutine(routine, answers)`.
   - Save questionnaire answers to `questionnaires` table.
   - Save routine to `routines` table.
   - Save steps to `routine_steps` table.
   - Redirect to `/dashboard`.
3. If guest:
   - Redirect to `/signup?redirect=/routine`.
   - After auth, return to `/routine` and auto-save.

### Regenerate

- "Generate Another Routine" navigates to `/questionnaire` and clears `localStorage`.

---

## 9. Reminders

### Logic

- Users set global morning and evening reminder times in `/profile`.
- Default: `08:00` and `20:00`.
- `/dashboard` displays the next upcoming routine based on current time:
  - Before evening time: show AM routine (or "both" steps marked AM).
  - After evening time: show PM routine.
- No scheduling, push, or email in MVP. Purely in-app UI.

### UI

- Dashboard card: "Your evening routine" with relevant steps.
- If no saved routines, show empty state with CTA to generate one.

---

## 10. Design System Implementation

### Approach

- Map `DESIGN.md` colors to CSS custom properties in `globals.css`.
- Extend Tailwind config with the custom colors and font tokens.
- Override shadcn/ui component tokens via CSS variables.
- Use **Inter Variable** as the substitute for the proprietary Super Sans VF.

### CSS Variables (globals.css)

```css
:root {
  --primary: #1b1938;
  --primary-deep: #0e0c1f;
  --on-primary: #ffffff;
  --ink: #292827;
  --ink-mute: #73706d;
  --ink-faint: #9a9794;
  --canvas: #ffffff;
  --canvas-soft: #fafaf8;
  --surface-violet-soft: #c9b4fa;
  --surface-teal-deep: #0e3030;
  --surface-teal-mid: #155555;
  --hairline: #e8e4dd;
  --hairline-dark: #3f3a52;
}
```

### Tailwind Config

Extend theme with:

```js
colors: {
  primary: 'var(--primary)',
  'primary-deep': 'var(--primary-deep)',
  ink: 'var(--ink)',
  // ... etc
}
```

### Font

```css
font-family:
  "Inter Variable",
  system-ui,
  -apple-system,
  "Segoe UI",
  Roboto,
  sans-serif;
```

Use `font-variation-settings: 'wght' 540` for display, `460` for body.

### shadcn/ui Base

Initialize with `npx shadcn@latest init --yes --template next --base-color stone`, then override `--primary` and `--foreground` to match `DESIGN.md`.

---

## 11. Environment Variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Gemini
GEMINI_API_KEY=

# Optional: Google OAuth (if configured in Supabase)
# No additional env vars needed if configured via Supabase dashboard
```

---

## 12. Project Structure

```text
src/
  app/
    (marketing)/
      page.tsx              # Landing page
    questionnaire/
      page.tsx              # Questionnaire client page
    routine/
      page.tsx              # Routine display client page
    dashboard/
      page.tsx              # Dashboard (protected)
    profile/
      page.tsx              # Profile + reminder times (protected)
    login/
      page.tsx
    signup/
      page.tsx
    layout.tsx              # Root layout
    globals.css             # CSS variables + Tailwind
  components/
    ui/                     # shadcn/ui components
    questionnaire/          # Questionnaire step components
    routine/                # Routine display components
    layout/                 # Nav, footer, hero
    dashboard/              # Dashboard cards
  lib/
    supabase/
      client.ts             # Browser client
      server.ts             # Server client
      middleware.ts         # Auth middleware helpers
    utils.ts                # cn() helper
    prompts/
      routine-generation.ts # Gemini prompt template
    schema/
      routine.ts            # Routine validation schema
  actions/
    generate-routine.ts     # Server Action: call Gemini
    save-routine.ts         # Server Action: save routine
    delete-routine.ts       # Server Action: delete routine
    update-profile.ts       # Server Action: update profile
  types/
    questionnaire.ts        # Questionnaire answer types
    routine.ts              # Routine and step types
  hooks/
    use-questionnaire.ts    # Questionnaire state + localStorage
```

---

## 13. Security Notes

- Never expose `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` to the client.
- All database reads/writes go through Server Actions or Supabase RLS.
- Enable RLS on every table.
- Validate all LLM outputs server-side before saving.
- Sanitize user inputs before sending to LLM prompt.

---

## 14. Development Workflow

1. Read `AGENTS.md`, `PRD.md`, and `DESIGN.md` before any work.
2. Build one feature at a time in the order defined in `PRD.md`.
3. Use official CLIs:
   - `npx shadcn@latest add <component>`
   - `npx supabase gen types ...`
   - `npx ctx7@latest ...`
4. Verify the happy path manually before moving on.
5. Keep the UI minimal and reusable.

---

## 15. Dependencies

```bash
# Initialize project
npx shadcn@latest init --yes --template next --base-color stone

# Add shadcn components
npx shadcn add button card input label checkbox radio-group select slider stepper dialog sheet toast

# Install runtime dependencies
npm install framer-motion lucide-react @supabase/ssr @supabase/supabase-js

# Optional but recommended
npm install zod
```

---

## 16. Open Technical Questions

- Should we add a simple rate-limit or caching layer for Gemini calls?
- Should unsaved guest routines be stored temporarily in `localStorage`?
- Should we support routine sharing via public links in a future phase?
