import { state } from './store.js'
import { getQuestion } from './questions.js'

// The "current" answer for a question is its most recent attempt.
export function latestByQuestion(attempts = state.attempts) {
  const map = {}
  for (const a of attempts) {
    const cur = map[a.question_key]
    if (!cur || a.created_at > cur.created_at) map[a.question_key] = a
  }
  return map
}

export function overall(attempts = state.attempts) {
  const total = attempts.length
  const correct = attempts.filter((a) => a.correct).length
  return {
    total,
    correct,
    wrong: total - correct,
    accuracy: total ? correct / total : 0,
  }
}

// Group accuracy by an arbitrary key extractor.
export function accuracyBy(keyFn, attempts = state.attempts) {
  const groups = {}
  for (const a of attempts) {
    const k = keyFn(a)
    if (!groups[k]) groups[k] = { key: k, total: 0, correct: 0 }
    groups[k].total++
    if (a.correct) groups[k].correct++
  }
  return Object.values(groups)
    .map((g) => ({ ...g, wrong: g.total - g.correct, accuracy: g.total ? g.correct / g.total : 0 }))
    .sort((a, b) => a.accuracy - b.accuracy)
}

export const bySection = (att) => accuracyBy((a) => a.section, att)
export const byDomain = (att) => accuracyBy((a) => a.domain, att)
export const byDifficulty = (att) => accuracyBy((a) => a.difficulty, att)

// Questions that currently need review: latest attempt was wrong OR flagged.
export function needsReview() {
  const latest = latestByQuestion()
  const keys = new Set()
  for (const [key, a] of Object.entries(latest)) if (!a.correct) keys.add(key)
  for (const [key, f] of Object.entries(state.flags)) if (f.flagged) keys.add(key)

  const items = []
  for (const key of keys) {
    const q = getQuestion(key)
    if (!q) continue
    const a = latest[key]
    const f = state.flags[key]
    items.push({
      question: q,
      lastAttempt: a || null,
      wrongNow: a ? !a.correct : false,
      flagged: Boolean(f && f.flagged),
      note: (f && f.note) || '',
      attempts: state.attempts.filter((x) => x.question_key === key).length,
      lastAt: a ? a.created_at : (f ? f.updated_at : ''),
    })
  }
  return items.sort((x, y) => (y.lastAt || '').localeCompare(x.lastAt || ''))
}

// Recent mistakes within the last `days`, grouped by domain — answers
// "what subjects are my recent mistakes".
export function recentMistakeDomains(days = 14) {
  const cutoff = new Date(Date.now() - days * 86400000).toISOString()
  const recent = state.attempts.filter((a) => !a.correct && a.created_at >= cutoff)
  const groups = {}
  for (const a of recent) {
    const k = a.section + ' · ' + a.domain
    groups[k] = (groups[k] || 0) + 1
  }
  return Object.entries(groups)
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count)
}

// Accuracy per day for a trend chart.
export function accuracyOverTime(days = 30) {
  const buckets = {}
  const now = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000).toISOString().slice(0, 10)
    buckets[d] = { day: d, total: 0, correct: 0 }
  }
  for (const a of state.attempts) {
    const d = a.created_at.slice(0, 10)
    if (buckets[d]) {
      buckets[d].total++
      if (a.correct) buckets[d].correct++
    }
  }
  return Object.values(buckets).map((b) => ({
    ...b,
    accuracy: b.total ? b.correct / b.total : null,
  }))
}

export function streak() {
  // Consecutive days (up to today) with at least one attempt.
  const days = new Set(state.attempts.map((a) => a.created_at.slice(0, 10)))
  let count = 0
  let cursor = new Date()
  // Allow today to be empty without breaking the streak.
  const today = cursor.toISOString().slice(0, 10)
  if (!days.has(today)) cursor = new Date(cursor.getTime() - 86400000)
  for (;;) {
    const d = cursor.toISOString().slice(0, 10)
    if (days.has(d)) {
      count++
      cursor = new Date(cursor.getTime() - 86400000)
    } else break
  }
  return count
}
