<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { connStatus } from '../lib/store.js'
import { openPalette, ui } from '../lib/ui.js'

const clock = ref('')
let timer = null

function tick() {
  const d = new Date()
  clock.value = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

onMounted(() => {
  tick()
  timer = setInterval(tick, 1000)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="statusbar">
    <button class="sb-hint" style="background: none; border: none; color: inherit; cursor: pointer; font: inherit" @click="openPalette">
      <kbd>⌘K</kbd> command
    </button>
    <span class="sb-sep">│</span>
    <button class="sb-hint sb-optional" style="background: none; border: none; color: inherit; cursor: pointer; font: inherit" @click="ui.help = true">
      <kbd>?</kbd> shortcuts
    </button>
    <span class="sb-sep sb-optional">│</span>
    <span class="sb-hint sb-optional"><kbd>g</kbd> <kbd>d</kbd> nav</span>

    <span class="right flex" style="gap: 8px">
      <span class="dot" :class="connStatus.dot" />
      <span>{{ connStatus.text }}</span>
      <span class="sb-sep">│</span>
      <span class="sb-optional">{{ clock }}</span>
    </span>
  </div>
</template>

<style scoped>
.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--faint);
  display: inline-block;
}
.dot.good {
  background: var(--good);
  box-shadow: 0 0 0 3px rgba(46, 192, 113, 0.16);
}
.dot.bad {
  background: var(--bad);
  box-shadow: 0 0 0 3px rgba(236, 92, 92, 0.16);
}
.dot.warn {
  background: var(--warn);
  box-shadow: 0 0 0 3px rgba(224, 165, 43, 0.16);
}
.dot.muted {
  background: var(--faint);
}
</style>
