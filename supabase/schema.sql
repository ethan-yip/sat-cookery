-- SAT Cookery — Supabase schema (optional cross-device sync).
-- Run this in your Supabase project's SQL editor.
-- The app works fine without any of this (localStorage only). Set it up only if
-- you want your attempts & marks synced across devices.

-- Every attempt at a question.
create table if not exists public.attempts (
  id           uuid primary key,
  user_id      uuid not null references auth.users (id) on delete cascade,
  question_key text not null,
  section      text,
  domain       text,
  difficulty   text,
  chosen       text,
  correct      boolean,
  time_ms      integer,
  created_at   timestamptz not null default now()
);

create index if not exists attempts_user_idx on public.attempts (user_id);
create index if not exists attempts_qkey_idx on public.attempts (user_id, question_key);

-- One row per question you've flagged and/or noted.
create table if not exists public.flags (
  user_id      uuid not null references auth.users (id) on delete cascade,
  question_key text not null,
  flagged      boolean default false,
  note         text default '',
  updated_at   timestamptz not null default now(),
  primary key (user_id, question_key)
);

-- Row-level security: each user only sees their own rows.
alter table public.attempts enable row level security;
alter table public.flags    enable row level security;

drop policy if exists "own attempts" on public.attempts;
create policy "own attempts" on public.attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own flags" on public.flags;
create policy "own flags" on public.flags
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
