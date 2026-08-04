<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import QuestionCard from '../components/QuestionCard.vue'
import { session, currentQuestion, progress, persistSession, endSession } from '../lib/practice.js'
import { recordAttempt, toggleFlag } from '../lib/store.js'
import { getQuestion } from '../lib/questions.js'
import { ui } from '../lib/ui.js'
import { calc, toggleCalc, closeCalc } from '../lib/calc.js'

const router = useRouter()
const chosen = ref(null)
const revealed = ref(false)
const qStart = ref(Date.now())

const q = computed(() => currentQuestion())
const prog = computed(() => progress())
const finished = ref(false)

onMounted(() => {
  if (!session.active || !session.queue.length) router.replace('/build')
  else loadCurrent()
  window.addEventListener('keydown', onKey)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  closeCalc()
})

const isMath = computed(() => q.value?.section === 'math')

const CHOICE_KEYS = { a: 'A', b: 'B', c: 'C', d: 'D', 1: 'A', 2: 'B', 3: 'C', 4: 'D' }

function onKey(e) {
  if (finished.value || ui.palette || ui.help) return
  const el = document.activeElement
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const question = q.value
  if (!question) return

  const mapped = CHOICE_KEYS[e.key.toLowerCase()]
  if (mapped && question.choices[mapped]) {
    e.preventDefault()
    if (!revealed.value) select(mapped)
    return
  }
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    if (revealed.value) next()
    else if (chosen.value) submit()
    return
  }
  if (e.key === 'ArrowRight') {
    e.preventDefault()
    if (revealed.value) next()
    else if (chosen.value) submit()
    return
  }
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    prev()
    return
  }
  if (e.key.toLowerCase() === 'f') {
    e.preventDefault()
    toggleFlag(question)
  }
}

function loadCurrent() {
  const cur = currentQuestion()
  const prev = cur && session.answers[cur.key]
  chosen.value = prev ? prev.chosen : null
  revealed.value = Boolean(prev)
  qStart.value = Date.now()
}

function select(k) {
  if (revealed.value) return
  chosen.value = k
}

function submit() {
  if (!chosen.value || revealed.value) return
  const question = q.value
  const timeMs = Date.now() - qStart.value
  recordAttempt(question, chosen.value, timeMs)
  session.answers[question.key] = {
    chosen: chosen.value,
    correct: chosen.value === question.answer,
    timeMs,
  }
  revealed.value = true
  persistSession()
}

function next() {
  if (session.index < session.queue.length - 1) {
    session.index++
    persistSession()
    loadCurrent()
  } else {
    finished.value = true
    endSession()
  }
}
function prev() {
  if (session.index > 0) {
    session.index--
    persistSession()
    loadCurrent()
  }
}

const summary = computed(() => {
  const answers = Object.entries(session.answers)
  const correct = answers.filter(([, a]) => a.correct).length
  const wrong = answers
    .filter(([, a]) => !a.correct)
    .map(([key, a]) => ({ q: getQuestion(key), chosen: a.chosen }))
    .filter((x) => x.q)
  return { total: answers.length, correct, wrong }
})

function retryWrong() {
  const keys = summary.value.wrong.map((w) => w.q.key)
  if (!keys.length) return
  session.active = true
  session.queue = keys
  session.index = 0
  session.answers = {}
  session.startedAt = new Date().toISOString()
  finished.value = false
  persistSession()
  loadCurrent()
}
</script>

<template>
  <div v-if="finished">
    <div class="card">
      <h2>Set complete</h2>
      <div class="grid cols-3">
        <div class="stat bordered"><div class="num">{{ summary.total }}</div><div class="label">Answered</div></div>
        <div class="stat bordered"><div class="num" style="color: var(--good)">{{ summary.correct }}</div><div class="label">Correct</div></div>
        <div class="stat bordered">
          <div class="num" style="color: var(--accent)">
            {{ summary.total ? Math.round((summary.correct / summary.total) * 100) : 0 }}%
          </div>
          <div class="label">Score</div>
        </div>
      </div>
      <div class="btn-row mt">
        <button v-if="summary.wrong.length" class="btn primary" @click="retryWrong">
          Redo {{ summary.wrong.length }} missed
        </button>
        <RouterLink class="btn" to="/build">New set</RouterLink>
        <RouterLink class="btn ghost" to="/analytics">Analytics</RouterLink>
      </div>
    </div>

    <div v-if="summary.wrong.length" class="mt">
      <h2>Missed questions</h2>
      <div v-for="w in summary.wrong" :key="w.q.key" class="mt">
        <QuestionCard :question="w.q" :revealed="true" :chosen="w.chosen" />
      </div>
    </div>
  </div>

  <div v-else-if="q">
    <div class="flex mb">
      <span class="label">{{ session.title }}</span>
      <span class="right flex" style="gap: 12px">
        <button
          v-if="isMath"
          class="btn ghost sm"
          :style="calc.open ? 'color:var(--accent);border-color:var(--accent)' : ''"
          title="Graphing calculator"
          @click="toggleCalc"
        >
          ▦ Calculator
        </button>
        <span class="mono muted small">{{ session.index + 1 }} / {{ session.queue.length }}</span>
      </span>
    </div>
    <div class="progress mb">
      <span :style="{ width: (session.index / session.queue.length) * 100 + '%' }" />
    </div>

    <QuestionCard :question="q" :revealed="revealed" :chosen="chosen" @select="select" />

    <div class="flex mt">
      <button class="btn ghost" :disabled="session.index === 0" @click="prev">← Prev</button>
      <span class="right btn-row">
        <button v-if="!revealed" class="btn primary" :disabled="!chosen" @click="submit">
          Check <kbd>↵</kbd>
        </button>
        <button v-else class="btn primary" @click="next">
          {{ session.index < session.queue.length - 1 ? 'Next' : 'Finish' }} <kbd>↵</kbd>
        </button>
      </span>
    </div>
    <p class="muted small center mt mono">{{ prog.correct }} / {{ prog.answered }} correct</p>
  </div>
</template>
