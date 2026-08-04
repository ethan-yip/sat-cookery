<script setup>
import { computed } from 'vue'
import BarChart from '../components/BarChart.vue'
import { state } from '../lib/store.js'
import { overall, bySection, byDomain, byDifficulty, accuracyOverTime } from '../lib/stats.js'
import { SECTIONS } from '../lib/questions.js'

const o = computed(() => overall())
const secRows = computed(() =>
  bySection().map((r) => ({ ...r, key: SECTIONS[r.key] || r.key }))
)
const diffRows = computed(() => {
  const order = { Easy: 0, Medium: 1, Hard: 2 }
  return byDifficulty().sort((a, b) => order[a.key] - order[b.key])
})
const mathDomains = computed(() =>
  byDomain(state.attempts.filter((a) => a.section === 'math'))
)
const engDomains = computed(() =>
  byDomain(state.attempts.filter((a) => a.section === 'english'))
)
const trend = computed(() => accuracyOverTime(30))

// Average time per question (seconds), by section.
const timeRows = computed(() => {
  const secs = ['math', 'english']
  return secs
    .map((s) => {
      const att = state.attempts.filter((a) => a.section === s && a.time_ms > 0)
      const avg = att.length ? att.reduce((t, a) => t + a.time_ms, 0) / att.length / 1000 : 0
      return { key: SECTIONS[s], avg, n: att.length }
    })
    .filter((r) => r.n)
})

// Build an SVG polyline for the accuracy trend.
const spark = computed(() => {
  const pts = trend.value
  const W = 640
  const H = 120
  const step = pts.length > 1 ? W / (pts.length - 1) : W
  const coords = []
  pts.forEach((p, i) => {
    if (p.accuracy === null) return
    const x = i * step
    const y = H - p.accuracy * H
    coords.push(`${x.toFixed(1)},${y.toFixed(1)}`)
  })
  return { line: coords.join(' '), W, H, hasData: coords.length > 1 }
})
</script>

<template>
  <div>
    <h1>Analytics</h1>
    <p class="page-sub">Performance breakdown across sections, domains, and difficulty.</p>

    <div v-if="!o.total" class="card mt empty">Answer some questions and this fills up.</div>

    <template v-else>
      <div class="grid cols-4 mt">
        <div class="card stat"><div class="num">{{ o.total }}</div><div class="label">answered</div></div>
        <div class="card stat"><div class="num" style="color: var(--good)">{{ o.correct }}</div><div class="label">correct</div></div>
        <div class="card stat"><div class="num" style="color: var(--bad)">{{ o.wrong }}</div><div class="label">wrong</div></div>
        <div class="card stat"><div class="num">{{ Math.round(o.accuracy * 100) }}%</div><div class="label">accuracy</div></div>
      </div>

      <div class="card mt">
        <h2>Accuracy over time <span class="muted small">· last 30 days</span></h2>
        <svg v-if="spark.hasData" :viewBox="`0 0 ${spark.W} ${spark.H}`" width="100%" height="130" preserveAspectRatio="none">
          <line x1="0" :y1="spark.H * 0.3" :x2="spark.W" :y2="spark.H * 0.3" stroke="var(--border)" stroke-dasharray="4" />
          <text x="4" :y="spark.H * 0.3 - 4" fill="var(--muted)" font-size="11">70%</text>
          <polyline
            :points="spark.line"
            fill="none"
            stroke="var(--accent)"
            stroke-width="2.5"
            stroke-linejoin="round"
          />
        </svg>
        <p v-else class="muted small">Not enough days with attempts yet.</p>
      </div>

      <div class="grid cols-2 mt">
        <div class="card">
          <h2>By section</h2>
          <BarChart :rows="secRows" />
        </div>
        <div class="card">
          <h2>By difficulty</h2>
          <BarChart :rows="diffRows" />
        </div>
      </div>

      <div class="grid cols-2 mt">
        <div class="card">
          <h2>Math domains</h2>
          <BarChart :rows="mathDomains" />
        </div>
        <div class="card">
          <h2>Reading & Writing domains</h2>
          <BarChart :rows="engDomains" />
        </div>
      </div>

      <div v-if="timeRows.length" class="card mt">
        <h2>Average time per question</h2>
        <div v-for="r in timeRows" :key="r.key" class="bar-row" style="grid-template-columns: 1fr auto">
          <div>{{ r.key }}</div>
          <div class="right"><strong>{{ r.avg.toFixed(1) }}s</strong> <span class="muted small">· {{ r.n }} q</span></div>
        </div>
      </div>
    </template>
  </div>
</template>
