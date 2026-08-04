# 🍳 SAT Cookery

A personal SAT practice tool. Build filtered practice sets, track every question you
get wrong (and any you mark ★), redo your mistakes, and get a full analytical
breakdown of where you're strong and weak. Math renders with **KaTeX**.

Built with **Vue 3 + Vite**, deploys to **Vercel**, with **optional** Supabase sync.

## Features

- **Build practice sets** filtered by section, domain / question type, and difficulty
  (e.g. only *Hard · Advanced Math*).
- **Question pools:** all, **my mistakes**, **marked ★**, or **unseen** — plus an option
  to skip questions you've already gotten right.
- **Session runner** with instant grading, explanations, per-question marking + notes,
  and a "redo the ones you missed" flow at the end.
- **Mistakes view** — everything you got wrong *or* marked, filterable, one-click "redo
  these", most-recent first.
- **Dashboard** — accuracy, day streak, recent mistakes by subject, weakest domains.
- **Analytics** — accuracy over time, by section / domain / difficulty, avg time per
  question.
- **Browse** the whole ~2,470-question bank with text search.
- **Offline-first:** all progress saved in your browser. Add Supabase creds to sync
  across devices — nothing is lost either way.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. No backend needed — it just works.

## The question bank

The bank is bundled as a static file at [`public/questions.json`](public/questions.json)
— a **one-time snapshot** of the source API, so there's no live API call on load. To
re-snapshot:

```bash
node scripts/fetch-questions.mjs
```

> Note: the source data has duplicate `id`s, so the app derives a stable content-hash
> key per question (see `src/lib/hash.js`) — that's what mistake tracking keys off of.

## Deploy to Vercel

1. Push this repo to GitHub (already at `ethan-yip/sat-cookery`).
2. In Vercel: **New Project → import the repo**. Framework preset **Vite**; build
   command `npm run build`; output `dist` (both already in `vercel.json`).
3. Deploy. That's it — the app runs fully client-side.

## Optional: Supabase sync

Without this, everything lives in your browser's localStorage. To sync across devices:

1. Create a Supabase project.
2. SQL editor → run [`supabase/schema.sql`](supabase/schema.sql).
3. Add env vars (locally in `.env`, and in Vercel → Project → Settings → Environment
   Variables):

   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJh...
   ```

4. Redeploy, open **Settings ⚙** in the app, and create an account / sign in. Your local
   progress is merged up on first sign-in.

Row-level security ensures your data is private to your account.

## Project structure

```
public/questions.json     bundled question bank (snapshot)
scripts/fetch-questions.mjs re-snapshot script
src/lib/
  questions.js            load + normalize + filter the bank
  hash.js                 stable content-hash keys
  store.js                attempts + flags (localStorage + optional Supabase)
  stats.js                all analytics computations
  practice.js             live session state
src/components/           MathText (KaTeX), QuestionCard, FilterPanel, BarChart, NavBar
src/views/                Dashboard, Build, Session, Mistakes, Analytics, Browse, Settings
supabase/schema.sql       optional sync tables + RLS
```
