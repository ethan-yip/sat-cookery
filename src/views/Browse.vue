<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import FilterPanel from '../components/FilterPanel.vue'
import QuestionCard from '../components/QuestionCard.vue'
import MathText from '../components/MathText.vue'
import { filterQuestions } from '../lib/questions.js'
import { startSession } from '../lib/practice.js'
import { getFlag } from '../lib/store.js'

const router = useRouter()
const sections = ref([])
const domains = ref([])
const difficulties = ref([])
const search = ref('')
const onlyMarked = ref(false)
const page = ref(1)
const perPage = 12
const openKey = ref(null)

const results = computed(() => {
  let list = filterQuestions({
    sections: sections.value,
    domains: domains.value,
    difficulties: difficulties.value,
  })
  const q = search.value.trim().toLowerCase()
  if (q) list = list.filter((x) => (x.prompt + ' ' + (x.passage || '')).toLowerCase().includes(q))
  if (onlyMarked.value) list = list.filter((x) => getFlag(x.key)?.flagged)
  return list
})

const paged = computed(() => results.value.slice(0, page.value * perPage))

function toggle(key) {
  openKey.value = openKey.value === key ? null : key
}
function practiceThese() {
  const keys = results.value.slice(0, 50).map((q) => q.key)
  if (!keys.length) return
  startSession({ title: 'Browse selection', keys, order: 'random' })
  router.push('/session')
}
</script>

<template>
  <div>
    <div class="flex wrap">
      <div>
        <h1>Question bank</h1>
        <p class="page-sub"><span class="mono">{{ results.length }}</span> questions match. Select one to preview and flag.</p>
      </div>
      <button class="right btn primary" :disabled="!results.length" @click="practiceThese">
        Practice first {{ Math.min(results.length, 50) }}
      </button>
    </div>

    <div class="card mt">
      <FilterPanel
        v-model:sections="sections"
        v-model:domains="domains"
        v-model:difficulties="difficulties"
      />
      <div class="divider" />
      <div class="grid cols-2">
        <div>
          <label class="fld">Search text</label>
          <input type="text" v-model="search" placeholder="Search question or passage…" />
        </div>
        <label class="flex small" style="align-items: flex-end; padding-bottom: 9px; cursor: pointer">
          <input type="checkbox" v-model="onlyMarked" style="width: auto" /> Only flagged
        </label>
      </div>
    </div>

    <div v-for="q in paged" :key="q.key" class="card mt" :class="{ flagbar: getFlag(q.key)?.flagged }">
      <div class="flex wrap" style="cursor: pointer" @click="toggle(q.key)">
        <span class="tag" :class="q.difficulty.toLowerCase()">{{ q.difficulty }}</span>
        <span class="tag">{{ q.domain }}</span>
        <span class="tag">{{ q.section === 'math' ? 'Math' : 'R&W' }}</span>
        <span v-if="getFlag(q.key)?.flagged" class="tag flag">Flagged</span>
        <span class="right faint">{{ openKey === q.key ? '▲' : '▼' }}</span>
      </div>
      <div v-if="openKey !== q.key" class="mt clip muted small">
        <MathText :text="q.prompt.slice(0, 150)" :inline="true" />
      </div>
      <div v-else class="mt">
        <QuestionCard :question="q" :revealed="true" :chosen="null" />
      </div>
    </div>

    <div v-if="paged.length < results.length" class="center mt">
      <button class="btn" @click="page++">Show more · {{ results.length - paged.length }} left</button>
    </div>
  </div>
</template>
