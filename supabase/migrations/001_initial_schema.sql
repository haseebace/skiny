-- Skiny initial schema
-- Tables: profiles, questionnaires, routines, routine_steps, reminders
-- Row Level Security is enabled on every table; users can only access their own rows.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  morning_reminder_time time not null default '08:00',
  evening_reminder_time time not null default '20:00'
);

-- ---------------------------------------------------------------------------
-- questionnaires (stores questionnaire answers as jsonb)
-- ---------------------------------------------------------------------------
create table if not exists public.questionnaires (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  answers jsonb not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- routines (generated and saved routines)
-- ---------------------------------------------------------------------------
create table if not exists public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  questionnaire_id uuid references public.questionnaires (id) on delete set null,
  title text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- routine_steps (individual steps linked to a routine)
-- ---------------------------------------------------------------------------
create table if not exists public.routine_steps (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references public.routines (id) on delete cascade,
  name text not null,
  category text not null check (
    category in (
      'cleanser',
      'toner',
      'serum',
      'moisturizer',
      'sunscreen',
      'exfoliant',
      'mask',
      'eye_cream',
      'treatment',
      'oil'
    )
  ),
  description text,
  product_suggestion text,
  time_of_day text not null check (time_of_day in ('am', 'pm', 'both')),
  "order" integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists routine_steps_routine_id_idx
  on public.routine_steps (routine_id);

-- ---------------------------------------------------------------------------
-- reminders (scheduled reminders per user; reserved for future use)
-- ---------------------------------------------------------------------------
create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  routine_id uuid references public.routines (id) on delete cascade,
  reminder_time timestamptz,
  is_completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.questionnaires enable row level security;
alter table public.routines enable row level security;
alter table public.routine_steps enable row level security;
alter table public.reminders enable row level security;

-- profiles: a user can read, insert, and update only their own profile.
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- questionnaires: a user can do everything with their own questionnaires.
create policy "questionnaires_all_own" on public.questionnaires
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- routines: a user can do everything with their own routines.
create policy "routines_all_own" on public.routines
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- routine_steps: a user can do everything with steps that belong to their routines.
create policy "routine_steps_all_own" on public.routine_steps
  for all to authenticated
  using (
    exists (
      select 1 from public.routines
      where public.routines.id = public.routine_steps.routine_id
        and public.routines.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.routines
      where public.routines.id = public.routine_steps.routine_id
        and public.routines.user_id = auth.uid()
    )
  );

-- reminders: a user can do everything with their own reminders.
create policy "reminders_all_own" on public.reminders
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger routines_set_updated_at
  before update on public.routines
  for each row execute function public.set_updated_at();
