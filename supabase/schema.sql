-- SAT Cookery — Supabase schema (optional cross-device sync).
-- Run this in your Supabase project's SQL editor.
--
-- Sign-in is Supabase Auth (email + password). There is no signup in the app —
-- create accounts yourself in the dashboard: Authentication -> Users -> Add user.
-- Row-level security keeps each account's attempts & flags private to that user.
-- The app also works with no backend at all (localStorage); set this up only if
-- you want cross-device sync.
--
-- Safe to re-run.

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

create table if not exists public.flags (
  user_id      uuid not null references auth.users (id) on delete cascade,
  question_key text not null,
  flagged      boolean default false,
  note         text default '',
  updated_at   timestamptz not null default now(),
  primary key (user_id, question_key)
);

alter table public.attempts enable row level security;
alter table public.flags    enable row level security;

drop policy if exists "own attempts" on public.attempts;
create policy "own attempts" on public.attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own flags" on public.flags;
create policy "own flags" on public.flags
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
