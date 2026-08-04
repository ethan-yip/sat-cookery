import { reactive } from 'vue'
import { filterQuestions, getQuestion } from './questions.js'
import { state } from './store.js'
import { latestByQuestion } from './stats.js'

// The live practice session. Persisted to sessionStorage so a refresh mid-set
// doesn't lose your place.
export const session = reactive({
  active: false,
  title: '',
  queue: [], // question keys
  index: 0,
  answers: {}, // key -> { chosen, correct, timeMs }
  startedAt: null,
})

const SS_KEY = 'sat.session'

export function restoreSession() {
  try {
    const raw = sessionStorage.getItem(SS_KEY)
    if (!raw) return
    Object.assign(session, JSON.parse(raw))
  } catch {
    /* ignore */
  }
}
export function persistSession() {
  try {
    sessionStorage.setItem(SS_KEY, JSON.stringify(session))
  } catch {
    /* ignore */
  }
}

function shuffle(arr) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// pool: 'all' | 'wrong' | 'flagged' | 'unseen'
export function buildPool({ sections, domains, difficulties, pool, excludeCorrect }) {
  let list = filterQuestions({ sections, domains, difficulties })
  const latest = latestByQuestion()

  if (pool === 'wrong') {
    list = list.filter((q) => latest[q.key] && !latest[q.key].correct)
  } else if (pool === 'flagged') {
    list = list.filter((q) => state.flags[q.key] && state.flags[q.key].flagged)
  } else if (pool === 'unseen') {
    list = list.filter((q) => !latest[q.key])
  } else if (excludeCorrect) {
    // 'all' but skip ones already answered correctly.
    list = list.filter((q) => !(latest[q.key] && latest[q.key].correct))
  }
  return list
}

export function startSession({ title, keys, order }) {
  const ordered = order === 'sequential' ? keys.slice() : shuffle(keys)
  session.active = true
  session.title = title || 'Practice'
  session.queue = ordered
  session.index = 0
  session.answers = {}
  session.startedAt = new Date().toISOString()
  persistSession()
}

export function startFromQuestions(list, opts = {}) {
  const keys = list.map((q) => q.key)
  startSession({ title: opts.title, keys, order: opts.order || 'random' })
}

export function currentQuestion() {
  const key = session.queue[session.index]
  return key ? getQuestion(key) : null
}

export function progress() {
  return {
    answered: Object.keys(session.answers).length,
    total: session.queue.length,
    correct: Object.values(session.answers).filter((a) => a.correct).length,
  }
}

export function endSession() {
  session.active = false
  persistSession()
}
