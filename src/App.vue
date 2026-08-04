<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from './components/NavBar.vue'
import CommandPalette from './components/CommandPalette.vue'
import ShortcutsHelp from './components/ShortcutsHelp.vue'
import StatusBar from './components/StatusBar.vue'
import DesmosCalculator from './components/DesmosCalculator.vue'
import { loadBank, bank } from './lib/questions.js'
import { initStore } from './lib/store.js'
import { restoreSession } from './lib/practice.js'
import { ui, closeOverlays } from './lib/ui.js'

const router = useRouter()
const booting = ref(true)

// vim-style leader (g then key) navigation.
let leader = null
let leaderAt = 0
const NAV = { d: '/', p: '/build', m: '/mistakes', a: '/analytics', b: '/browse', s: '/settings' }

function isTyping() {
  const el = document.activeElement
  return (
    el &&
    (el.tagName === 'INPUT' ||
      el.tagName === 'TEXTAREA' ||
      el.tagName === 'SELECT' ||
      el.isContentEditable)
  )
}

function onKey(e) {
  // Command palette — works even while typing.
  if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
    e.preventDefault()
    ui.palette = !ui.palette
    return
  }
  if (e.key === 'Escape') {
    closeOverlays()
    return
  }
  // The palette/help handle their own keys; don't double-process.
  if (ui.palette || ui.help || isTyping()) return

  if (e.key === '?') {
    e.preventDefault()
    ui.help = !ui.help
    return
  }

  const now = Date.now()
  if (leader === 'g' && now - leaderAt < 1200) {
    if (NAV[e.key]) {
      e.preventDefault()
      router.push(NAV[e.key])
    }
    leader = null
    return
  }
  if (e.key === 'g') {
    leader = 'g'
    leaderAt = now
    return
  }
  leader = null
}

onMounted(async () => {
  window.addEventListener('keydown', onKey)
  restoreSession()
  await Promise.all([loadBank(), initStore()])
  booting.value = false
})
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="app">
    <NavBar />
    <div v-if="booting || bank.loading" class="empty">
      <div class="spinner" />
      Loading question bank…
    </div>
    <div v-else-if="bank.error" class="card">
      <h2>Couldn't load questions</h2>
      <p class="muted">{{ bank.error }}</p>
    </div>
    <RouterView v-else />
  </div>

  <button class="help-fab" title="Keyboard shortcuts (press ?)" aria-label="Keyboard shortcuts" @click="ui.help = true">
    ?
  </button>

  <CommandPalette />
  <ShortcutsHelp />
  <DesmosCalculator />
  <StatusBar />
</template>
