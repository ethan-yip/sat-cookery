import { reactive, computed } from 'vue'
import { supabase, supabaseEnabled } from './supabase.js'

// -----------------------------------------------------------------------------
// Persistence model
//
// localStorage is ALWAYS the primary store, so the app works with zero backend.
// If Supabase is configured *and* you're signed in, writes are mirrored to
// Supabase and your rows are merged in on load. Sign-in uses Supabase Auth
// (email + password), but there is NO self-serve signup in the app — accounts
// are created by the owner in the Supabase dashboard (Authentication -> Users).
// Row-level security keeps each account's data private.
// -----------------------------------------------------------------------------

const LS_ATTEMPTS = 'sat.attempts'
const LS_FLAGS = 'sat.flags'

export const state = reactive({
  ready: false,
  user: null, // Supabase user when signed in
  syncing: false,
  // Connectivity to Supabase: 'disabled' (no env), 'checking', 'online', 'offline'
  health: supabaseEnabled ? 'checking' : 'disabled',
  lastCheck: null,
  attempts: [], // { id, question_key, section, domain, difficulty, chosen, correct, time_ms, created_at }
  flags: {}, // question_key -> { question_key, flagged, note, updated_at }
})

export const cloudEnabled = computed(() => supabaseEnabled)
export const signedIn = computed(() => Boolean(state.user))

// Single source of truth for the status pill / panel.
export const connStatus = computed(() => {
  if (!supabaseEnabled) return { level: 'local', text: 'Local only', dot: 'muted' }
  if (state.health === 'checking') return { level: 'checking', text: 'Checking…', dot: 'muted' }
  if (state.health === 'offline') return { level: 'offline', text: 'Server unreachable', dot: 'bad' }
  if (state.syncing) return { level: 'syncing', text: 'Syncing…', dot: 'warn' }
  if (state.user) return { level: 'synced', text: 'Synced', dot: 'good' }
  return { level: 'online', text: 'Online · sign in', dot: 'warn' }
})

// Ping Supabase's auth health endpoint — validates the URL + key are reachable
// without needing to be signed in.
export async function checkHealth() {
  if (!supabaseEnabled) {
    state.health = 'disabled'
    return
  }
  state.health = 'checking'
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  try {
    const res = await fetch(`${url}/auth/v1/health`, { headers: { apikey: key } })
    state.health = res.ok ? 'online' : 'offline'
  } catch {
    state.health = 'offline'
  }
  state.lastCheck = new Date().toISOString()
}

// ---- localStorage helpers ---------------------------------------------------

function readLS(key, fallback) {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch {
    return fallback
  }
}
function writeLS(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val))
  } catch {
    /* quota / private mode — ignore */
  }
}

function persistLocal() {
  writeLS(LS_ATTEMPTS, state.attempts)
  writeLS(LS_FLAGS, state.flags)
}

// ---- init & sync ------------------------------------------------------------

export async function initStore() {
  state.attempts = readLS(LS_ATTEMPTS, [])
  state.flags = readLS(LS_FLAGS, {})

  if (supabaseEnabled) {
    checkHealth() // fire-and-forget connectivity probe
    const { data } = await supabase.auth.getSession()
    state.user = data?.session?.user || null
    supabase.auth.onAuthStateChange((_e, session) => {
      const was = state.user?.id
      state.user = session?.user || null
      if (state.user && state.user.id !== was) syncFromCloud()
      if (!state.user) {
        // Signed out: clear the working set so another account's data is clean.
        state.attempts = []
        state.flags = {}
        persistLocal()
      }
    })
    if (state.user) await syncFromCloud()
  }
  state.ready = true
}

async function syncFromCloud() {
  if (!supabaseEnabled || !state.user) return
  state.syncing = true
  try {
    // RLS scopes these SELECTs to the signed-in user automatically.
    const [{ data: rAttempts }, { data: rFlags }] = await Promise.all([
      supabase.from('attempts').select('*'),
      supabase.from('flags').select('*'),
    ])

    // Merge attempts: union by id.
    const seen = new Set(state.attempts.map((a) => a.id))
    for (const a of rAttempts || []) {
      if (!seen.has(a.id)) {
        state.attempts.push(a)
        seen.add(a.id)
      }
    }
    // Push any purely-local attempts up to the cloud.
    const remoteIds = new Set((rAttempts || []).map((a) => a.id))
    const missingLocally = state.attempts
      .filter((a) => !remoteIds.has(a.id))
      .map((a) => withUser(a))
    if (missingLocally.length) await supabase.from('attempts').insert(missingLocally)

    // Merge flags: latest updated_at wins.
    const remoteFlags = {}
    for (const f of rFlags || []) remoteFlags[f.question_key] = f
    const toUpsert = []
    for (const key of new Set([...Object.keys(state.flags), ...Object.keys(remoteFlags)])) {
      const local = state.flags[key]
      const remote = remoteFlags[key]
      if (remote && (!local || remote.updated_at >= local.updated_at)) {
        state.flags[key] = {
          question_key: remote.question_key,
          flagged: remote.flagged,
          note: remote.note,
          updated_at: remote.updated_at,
        }
      } else if (local && (!remote || local.updated_at > remote.updated_at)) {
        toUpsert.push(withUser(local))
      }
    }
    if (toUpsert.length) await supabase.from('flags').upsert(toUpsert)

    state.attempts.sort((a, b) => a.created_at.localeCompare(b.created_at))
    persistLocal()
  } catch (e) {
    console.warn('Cloud sync failed (staying local):', e.message)
  } finally {
    state.syncing = false
  }
}

function withUser(row) {
  return { ...row, user_id: state.user.id }
}

// ---- auth (sign-in only; accounts are created in the Supabase dashboard) -----

export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}
export async function signOut() {
  await supabase.auth.signOut()
  state.user = null
}

// ---- writes -----------------------------------------------------------------

export function recordAttempt(q, chosen, timeMs) {
  const attempt = {
    id: crypto.randomUUID(),
    question_key: q.key,
    section: q.section,
    domain: q.domain,
    difficulty: q.difficulty,
    chosen,
    correct: chosen === q.answer,
    time_ms: timeMs || 0,
    created_at: new Date().toISOString(),
  }
  state.attempts.push(attempt)
  persistLocal()
  if (supabaseEnabled && state.user) {
    supabase
      .from('attempts')
      .insert(withUser(attempt))
      .then(({ error }) => error && console.warn('attempt sync failed', error.message))
  }
  return attempt
}

export function setFlag(q, { flagged, note }) {
  const existing = state.flags[q.key] || {}
  const row = {
    question_key: q.key,
    flagged: flagged !== undefined ? flagged : existing.flagged || false,
    note: note !== undefined ? note : existing.note || '',
    updated_at: new Date().toISOString(),
  }
  state.flags[q.key] = row
  persistLocal()
  if (supabaseEnabled && state.user) {
    supabase
      .from('flags')
      .upsert(withUser(row), { onConflict: 'user_id,question_key' })
      .then(({ error }) => error && console.warn('flag sync failed', error.message))
  }
}

export function getFlag(key) {
  return state.flags[key] || null
}

export function toggleFlag(q) {
  const cur = getFlag(q.key)
  setFlag(q, { flagged: !(cur && cur.flagged) })
}

// ---- bulk / export ----------------------------------------------------------

export function exportData() {
  return JSON.stringify({ attempts: state.attempts, flags: state.flags }, null, 2)
}

export async function clearAll() {
  state.attempts = []
  state.flags = {}
  persistLocal()
  if (supabaseEnabled && state.user) {
    await supabase.from('attempts').delete().eq('user_id', state.user.id)
    await supabase.from('flags').delete().eq('user_id', state.user.id)
  }
}
