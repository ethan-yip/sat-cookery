import { reactive } from 'vue'
import { contentKey } from './hash.js'
import { idbGet, idbSet } from './idb.js'

// The question bank is bundled as a static file (public/questions.json) captured
// once from the jsonsilo API — no live API call on load. It's fetched from our
// own origin a single time and then cached in IndexedDB.
const QUESTIONS_URL = import.meta.env.VITE_QUESTIONS_URL || '/questions.json'

const CACHE_KEY = 'bank:v1'
const CACHE_TTL = 1000 * 60 * 60 * 24 * 7 // 7 days

export const SECTIONS = {
  math: 'Math',
  english: 'Reading & Writing',
}

// Canonical domain lists (from the actual data) for stable filter ordering.
export const DOMAINS = {
  math: [
    'Algebra',
    'Advanced Math',
    'Problem-Solving and Data Analysis',
    'Geometry and Trigonometry',
  ],
  english: [
    'Information and Ideas',
    'Craft and Structure',
    'Expression of Ideas',
    'Standard English Conventions',
  ],
}

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard']

export const bank = reactive({
  loading: true,
  error: null,
  questions: [], // normalized, deduped
  byKey: {}, // key -> question
})

function normalizeSection(section, items) {
  const out = []
  for (const item of items || []) {
    const q = item.question || {}
    if (!q.question || !q.choices || !q.correct_answer) continue
    const choices = q.choices
    const key = contentKey(section, q.question, choices)
    out.push({
      key,
      apiId: item.id,
      section,
      domain: item.domain || 'Uncategorized',
      difficulty: item.difficulty || 'Medium',
      passage: q.paragraph && q.paragraph !== 'null' ? q.paragraph : null,
      prompt: q.question,
      choices,
      choiceKeys: Object.keys(choices).sort(),
      answer: q.correct_answer,
      explanation: q.explanation && q.explanation !== 'null' ? q.explanation : '',
    })
  }
  return out
}

function normalize(raw) {
  const math = normalizeSection('math', raw.math)
  const english = normalizeSection('english', raw.english)
  const all = [...math, ...english]
  // De-duplicate on content key (the raw data contains repeats).
  const byKey = {}
  const questions = []
  for (const q of all) {
    if (byKey[q.key]) continue
    byKey[q.key] = q
    questions.push(q)
  }
  return { questions, byKey }
}

export async function loadBank(force = false) {
  bank.loading = true
  bank.error = null
  try {
    let raw
    const cached = force ? null : await idbGet(CACHE_KEY)
    if (cached && Date.now() - cached.at < CACHE_TTL) {
      raw = cached.raw
    } else {
      const res = await fetch(QUESTIONS_URL)
      if (!res.ok) throw new Error('Failed to fetch questions: ' + res.status)
      raw = await res.json()
      idbSet(CACHE_KEY, { at: Date.now(), raw })
    }
    const { questions, byKey } = normalize(raw)
    bank.questions = questions
    bank.byKey = byKey
  } catch (e) {
    bank.error = e.message || String(e)
  } finally {
    bank.loading = false
  }
}

export function getQuestion(key) {
  return bank.byKey[key]
}

// Build a filtered pool from the bank.
export function filterQuestions({ sections, domains, difficulties } = {}) {
  return bank.questions.filter((q) => {
    if (sections && sections.length && !sections.includes(q.section)) return false
    if (domains && domains.length && !domains.includes(q.domain)) return false
    if (difficulties && difficulties.length && !difficulties.includes(q.difficulty))
      return false
    return true
  })
}
