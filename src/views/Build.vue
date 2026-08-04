<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import FilterPanel from '../components/FilterPanel.vue'
import { buildPool, startSession } from '../lib/practice.js'
import { SECTIONS } from '../lib/questions.js'

const router = useRouter()

const sections = ref([])
const domains = ref([])
const difficulties = ref([])
const pool = ref('all') // all | wrong | flagged | unseen
const excludeCorrect = ref(false)
const count = ref(15)
const order = ref('random')

const poolOptions = [
  { v: 'all', label: 'All questions', hint: 'Everything matching the filters' },
  { v: 'wrong', label: 'My mistakes', hint: 'Questions I last got wrong' },
  { v: 'flagged', label: 'Flagged', hint: 'Questions I flagged for review' },
  { v: 'unseen', label: 'Unseen', hint: "Questions I haven't tried yet" },
]

const matching = computed(() =>
  buildPool({
    sections: sections.value,
    domains: domains.value,
    difficulties: difficulties.value,
    pool: pool.value,
    excludeCorrect: excludeCorrect.value,
  })
)

const willUse = computed(() => Math.min(count.value || 0, matching.value.length))

function label() {
  const p = poolOptions.find((o) => o.v === pool.value)
  const secs = sections.value.length
    ? sections.value.map((s) => SECTIONS[s]).join(' + ')
    : 'All sections'
  return `${p.label} · ${secs}`
}

function start() {
  const list = matching.value.slice()
  // Shuffle-then-slice for random; sequential keeps bank order.
  let chosen = list
  if (order.value === 'random') {
    for (let i = chosen.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[chosen[i], chosen[j]] = [chosen[j], chosen[i]]
    }
  }
  chosen = chosen.slice(0, count.value)
  startSession({ title: label(), keys: chosen.map((q) => q.key), order: 'sequential' })
  router.push('/session')
}
</script>

<template>
  <div>
    <h1>Build a practice set</h1>
    <p class="page-sub">Target a specific type, difficulty, and pool.</p>

    <div class="grid cols-2 mt">
      <div class="card">
        <h2>Filters</h2>
        <FilterPanel
          v-model:sections="sections"
          v-model:domains="domains"
          v-model:difficulties="difficulties"
        />
      </div>

      <div class="card">
        <h2>Question pool</h2>
        <div class="chips mb">
          <div
            v-for="o in poolOptions"
            :key="o.v"
            class="chip"
            :class="{ on: pool === o.v }"
            :title="o.hint"
            @click="pool = o.v"
          >
            {{ o.label }}
          </div>
        </div>

        <label v-if="pool === 'all'" class="flex small mb" style="cursor: pointer">
          <input type="checkbox" v-model="excludeCorrect" style="width: auto" />
          Skip questions I've already answered correctly
        </label>

        <div class="grid cols-2">
          <div>
            <label class="fld">How many questions</label>
            <input type="number" v-model.number="count" min="1" max="100" />
          </div>
          <div>
            <label class="fld">Order</label>
            <select v-model="order">
              <option value="random">Shuffle</option>
              <option value="sequential">In order</option>
            </select>
          </div>
        </div>

        <div class="divider" />
        <div class="flex">
          <div class="stat">
            <div class="num">{{ matching.length }}</div>
            <div class="label">Match filters</div>
          </div>
          <div class="right">
            <button class="btn primary" :disabled="!willUse" @click="start">
              Start {{ willUse }} question{{ willUse === 1 ? '' : 's' }} →
            </button>
          </div>
        </div>
        <p v-if="!matching.length" class="muted small mt">
          Nothing matches. Loosen the filters or pick a different pool.
        </p>
      </div>
    </div>
  </div>
</template>
