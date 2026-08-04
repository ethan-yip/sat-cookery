<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ui, closeOverlays } from '../lib/ui.js'
import { buildPool, startSession } from '../lib/practice.js'
import { toggleCalc } from '../lib/calc.js'

const router = useRouter()
const query = ref('')
const active = ref(0)
const inputEl = ref(null)

function go(path) {
  closeOverlays()
  router.push(path)
}
function quick10() {
  const list = buildPool({ pool: 'all', excludeCorrect: true })
  const keys = list.sort(() => Math.random() - 0.5).slice(0, 10).map((q) => q.key)
  if (!keys.length) return
  startSession({ title: 'Quick 10', keys, order: 'sequential' })
  go('/session')
}
function redoMistakes() {
  const list = buildPool({ pool: 'wrong' })
  const keys = list.slice(0, 20).map((q) => q.key)
  if (!keys.length) return
  startSession({ title: 'Redo mistakes', keys, order: 'random' })
  go('/session')
}

const commands = [
  { cat: 'Go', label: 'Dashboard', hint: 'g d', kw: 'home overview', run: () => go('/') },
  { cat: 'Go', label: 'Practice — build a set', hint: 'g p', kw: 'build drill', run: () => go('/build') },
  { cat: 'Go', label: 'Mistakes & flagged', hint: 'g m', kw: 'wrong review redo', run: () => go('/mistakes') },
  { cat: 'Go', label: 'Analytics', hint: 'g a', kw: 'stats breakdown charts', run: () => go('/analytics') },
  { cat: 'Go', label: 'Browse the bank', hint: 'g b', kw: 'search questions', run: () => go('/browse') },
  { cat: 'Go', label: 'Settings & sync', hint: 'g s', kw: 'supabase account', run: () => go('/settings') },
  { cat: 'Run', label: 'Quick 10 questions', hint: '', kw: 'start practice fast', run: quick10 },
  { cat: 'Run', label: 'Redo my mistakes', hint: '', kw: 'wrong review', run: redoMistakes },
  { cat: 'Run', label: 'Toggle graphing calculator', hint: '', kw: 'desmos math graph plot', run: () => { closeOverlays(); toggleCalc() } },
  { cat: 'Help', label: 'Keyboard shortcuts', hint: '?', kw: 'keys help', run: () => { closeOverlays(); ui.help = true } },
]

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return commands
  return commands.filter((c) => (c.label + ' ' + c.cat + ' ' + c.kw).toLowerCase().includes(q))
})

watch(
  () => ui.palette,
  (open) => {
    if (open) {
      query.value = ''
      active.value = 0
      nextTick(() => inputEl.value && inputEl.value.focus())
    }
  }
)
watch(filtered, () => {
  active.value = 0
})

function onKey(e) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    active.value = Math.min(active.value + 1, filtered.value.length - 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    active.value = Math.max(active.value - 1, 0)
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const cmd = filtered.value[active.value]
    if (cmd) cmd.run()
  }
}
</script>

<template>
  <div v-if="ui.palette" class="overlay" @click.self="closeOverlays">
    <div class="palette">
      <input
        ref="inputEl"
        v-model="query"
        type="text"
        placeholder="Type a command or search…"
        @keydown="onKey"
      />
      <div class="palette-list">
        <div
          v-for="(c, i) in filtered"
          :key="c.label"
          class="palette-item"
          :class="{ active: i === active }"
          @mouseenter="active = i"
          @click="c.run()"
        >
          <span class="pi-cat">{{ c.cat }}</span>
          <span class="pi-label">{{ c.label }}</span>
          <span v-if="c.hint" class="pi-hint">{{ c.hint }}</span>
        </div>
        <div v-if="!filtered.length" class="empty">No matching command.</div>
      </div>
      <div class="palette-foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
        <span><kbd>↵</kbd> run</span>
        <span><kbd>esc</kbd> close</span>
      </div>
    </div>
  </div>
</template>
