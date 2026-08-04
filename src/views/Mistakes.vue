<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import QuestionCard from '../components/QuestionCard.vue'
import MathText from '../components/MathText.vue'
import { needsReview } from '../lib/stats.js'
import { startSession } from '../lib/practice.js'

const router = useRouter()

const filterSection = ref('all')
const filterKind = ref('all')
const filterDiff = ref('all')
const expanded = ref(null)

const all = computed(() => needsReview())

const filtered = computed(() =>
  all.value.filter((item) => {
    if (filterSection.value !== 'all' && item.question.section !== filterSection.value) return false
    if (filterKind.value === 'wrong' && !item.wrongNow) return false
    if (filterKind.value === 'flagged' && !item.flagged) return false
    if (filterDiff.value !== 'all' && item.question.difficulty !== filterDiff.value) return false
    return true
  })
)

function redo() {
  const keys = filtered.value.map((i) => i.question.key)
  if (!keys.length) return
  startSession({ title: 'Mistake review', keys, order: 'random' })
  router.push('/session')
}
function toggle(key) {
  expanded.value = expanded.value === key ? null : key
}
</script>

<template>
  <div>
    <div class="flex wrap">
      <div>
        <h1>Mistakes &amp; flagged</h1>
        <p class="page-sub">Everything answered wrong or flagged — most recent first.</p>
      </div>
      <button class="right btn primary" :disabled="!filtered.length" @click="redo">
        Redo {{ filtered.length }}
      </button>
    </div>

    <div class="card mt">
      <div class="grid cols-3">
        <div>
          <label class="fld">Section</label>
          <select v-model="filterSection">
            <option value="all">All</option>
            <option value="math">Math</option>
            <option value="english">Reading &amp; Writing</option>
          </select>
        </div>
        <div>
          <label class="fld">Type</label>
          <select v-model="filterKind">
            <option value="all">Wrong + flagged</option>
            <option value="wrong">Only wrong</option>
            <option value="flagged">Only flagged</option>
          </select>
        </div>
        <div>
          <label class="fld">Difficulty</label>
          <select v-model="filterDiff">
            <option value="all">All</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </div>
      </div>
    </div>

    <div v-if="!filtered.length" class="card mt empty">
      Nothing matches this filter.
    </div>

    <div v-for="item in filtered" :key="item.question.key" class="card mt" :class="{ flagbar: item.flagged }">
      <div class="flex wrap" style="cursor: pointer" @click="toggle(item.question.key)">
        <span class="tag" :class="item.question.difficulty.toLowerCase()">{{ item.question.difficulty }}</span>
        <span class="tag">{{ item.question.domain }}</span>
        <span v-if="item.wrongNow" class="tag bad">Missed</span>
        <span v-if="item.flagged" class="tag flag">Flagged</span>
        <span class="mono faint small">{{ item.attempts }} attempt{{ item.attempts === 1 ? '' : 's' }}</span>
        <span class="right faint">{{ expanded === item.question.key ? '▲' : '▼' }}</span>
      </div>
      <div v-if="expanded !== item.question.key" class="mt clip muted small">
        <MathText :text="item.question.prompt.slice(0, 150)" :inline="true" />
      </div>
      <div v-if="item.note && expanded !== item.question.key" class="small muted mt">
        <span class="label">Note</span> {{ item.note }}
      </div>

      <div v-if="expanded === item.question.key" class="mt">
        <QuestionCard
          :question="item.question"
          :revealed="true"
          :chosen="item.lastAttempt ? item.lastAttempt.chosen : null"
        />
      </div>
    </div>
  </div>
</template>
