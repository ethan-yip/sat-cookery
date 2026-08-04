<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import BarChart from '../components/BarChart.vue'
import { overall, byDomain, recentMistakeDomains, needsReview, streak } from '../lib/stats.js'
import { startSession, buildPool } from '../lib/practice.js'

const router = useRouter()

const o = computed(() => overall())
const domains = computed(() => byDomain().slice(0, 6))
const recentDomains = computed(() => recentMistakeDomains(14))
const review = computed(() => needsReview())
const day = computed(() => streak())

function quickRedo() {
  const list = buildPool({ pool: 'wrong' })
  if (!list.length) return
  const keys = list.slice(0, 20).map((q) => q.key)
  startSession({ title: 'Redo mistakes', keys, order: 'random' })
  router.push('/session')
}
function quick10() {
  const list = buildPool({ pool: 'all', excludeCorrect: true })
  const keys = list.sort(() => Math.random() - 0.5).slice(0, 10).map((q) => q.key)
  startSession({ title: 'Quick 10', keys, order: 'sequential' })
  router.push('/session')
}
</script>

<template>
  <div>
    <h1>Dashboard</h1>
    <p class="page-sub">Prep overview and quick actions.</p>

    <div class="grid cols-4 mt">
      <div class="card stat">
        <div class="num">{{ o.total }}</div>
        <div class="label">Questions answered</div>
      </div>
      <div class="card stat">
        <div class="num" :style="{ color: o.accuracy >= 0.7 ? 'var(--good)' : 'var(--warn)' }">
          {{ o.total ? Math.round(o.accuracy * 100) : 0 }}%
        </div>
        <div class="label">Overall accuracy</div>
      </div>
      <div class="card stat">
        <div class="num" style="color: var(--bad)">{{ review.length }}</div>
        <div class="label">Need review</div>
      </div>
      <div class="card stat">
        <div class="num">{{ day }}</div>
        <div class="label">Day streak</div>
      </div>
    </div>

    <div class="card mt">
      <div class="flex wrap">
        <span class="label">Start a set</span>
        <div class="right btn-row">
          <button class="btn" @click="quick10">Quick 10</button>
          <button class="btn primary" :disabled="!review.length" @click="quickRedo">Redo mistakes</button>
          <RouterLink class="btn ghost" to="/build">Custom set</RouterLink>
        </div>
      </div>
    </div>

    <div v-if="!o.total" class="card mt empty">
      No attempts recorded yet. <RouterLink to="/build">Build your first set</RouterLink> to start tracking.
    </div>

    <div v-else class="grid cols-2 mt">
      <div class="card">
        <h2>Recent mistakes by subject — 14d</h2>
        <div v-if="!recentDomains.length" class="muted small">No mistakes in the last 14 days.</div>
        <table v-else class="tbl">
          <tbody>
            <tr v-for="r in recentDomains" :key="r.key">
              <td>{{ r.key }}</td>
              <td class="figure" style="color: var(--bad)">{{ r.count }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card">
        <h2>Weakest domains</h2>
        <BarChart :rows="domains" />
        <div class="mt"><RouterLink class="small" to="/analytics">Full breakdown →</RouterLink></div>
      </div>
    </div>

    <div v-if="review.length" class="card mt">
      <div class="flex mb">
        <h2 style="margin: 0">Needs review</h2>
        <RouterLink class="right small" to="/mistakes">All {{ review.length }} →</RouterLink>
      </div>
      <RouterLink
        v-for="item in review.slice(0, 6)"
        :key="item.question.key"
        to="/mistakes"
        class="rowlink"
        style="grid-template-columns: 1fr auto"
      >
        <div class="clip">
          <span v-if="item.flagged" class="tag flag" style="margin-right: 8px">Flagged</span>{{ item.question.prompt.slice(0, 96) }}
        </div>
        <div class="flex">
          <span class="tag" :class="item.question.difficulty.toLowerCase()">{{ item.question.difficulty }}</span>
          <span v-if="item.wrongNow" class="tag bad">Missed</span>
        </div>
      </RouterLink>
    </div>
  </div>
</template>
