<script setup>
// Horizontal accuracy bars. rows: [{ key, total, correct, wrong, accuracy }]
defineProps({
  rows: { type: Array, default: () => [] },
  labelFn: { type: Function, default: (r) => r.key },
})

function color(acc) {
  if (acc >= 0.8) return 'var(--good)'
  if (acc >= 0.55) return 'var(--warn)'
  return 'var(--bad)'
}
</script>

<template>
  <div>
    <div v-for="r in rows" :key="r.key" class="bar-row">
      <div class="bar-label" :title="labelFn(r)">{{ labelFn(r) }}</div>
      <div class="bar-track">
        <div
          class="bar-fill"
          :style="{ width: Math.round(r.accuracy * 100) + '%', background: color(r.accuracy) }"
        />
      </div>
      <div class="bar-val">
        {{ Math.round(r.accuracy * 100) }}%<span class="faint"> · {{ r.correct }}/{{ r.total }}</span>
      </div>
    </div>
    <div v-if="!rows.length" class="muted small">No data yet.</div>
  </div>
</template>
