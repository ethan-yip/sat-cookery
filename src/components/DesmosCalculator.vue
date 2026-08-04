<script setup>
import { ref, watch, onBeforeUnmount, nextTick } from 'vue'
import { calc, closeCalc, loadDesmos } from '../lib/calc.js'

const panelEl = ref(null)
const mountEl = ref(null)
const error = ref('')
const loading = ref(false)

let calculator = null
let initialized = false

// Boot the Desmos instance the first time the panel is opened.
async function ensureCalculator() {
  if (initialized) return
  initialized = true
  loading.value = true
  error.value = ''
  try {
    const Desmos = await loadDesmos()
    await nextTick()
    if (!mountEl.value) return
    calculator = Desmos.GraphingCalculator(mountEl.value, {
      keypad: true,
      expressions: true,
      settingsMenu: true,
      zoomButtons: true,
      expressionsTopbar: true,
      border: false,
      lockViewport: false,
      autosize: true,
    })
  } catch (e) {
    initialized = false
    error.value = e.message || String(e)
  } finally {
    loading.value = false
  }
}

watch(
  () => calc.open,
  (open) => {
    if (open) ensureCalculator()
  }
)

onBeforeUnmount(() => {
  if (calculator) {
    calculator.destroy()
    calculator = null
  }
})

// ---- Drag (via the header) ----
function startDrag(e) {
  if (e.button != null && e.button !== 0) return
  const startX = e.clientX
  const startY = e.clientY
  const originX = calc.x
  const originY = calc.y
  const onMove = (ev) => {
    const w = calc.w
    const h = calc.h
    let nx = originX + (ev.clientX - startX)
    let ny = originY + (ev.clientY - startY)
    nx = Math.min(Math.max(nx, 0), window.innerWidth - w)
    ny = Math.min(Math.max(ny, 0), window.innerHeight - 40)
    calc.x = nx
    calc.y = ny
  }
  const onUp = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

// ---- Resize (via the corner grip) ----
const MIN_W = 300
const MIN_H = 340
function startResize(e) {
  e.stopPropagation()
  const startX = e.clientX
  const startY = e.clientY
  const originW = calc.w
  const originH = calc.h
  const onMove = (ev) => {
    calc.w = Math.max(MIN_W, Math.min(originW + (ev.clientX - startX), window.innerWidth - calc.x))
    calc.h = Math.max(MIN_H, Math.min(originH + (ev.clientY - startY), window.innerHeight - calc.y))
    if (calculator) calculator.resize()
  }
  const onUp = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

function reset() {
  if (calculator) calculator.setBlank()
}
</script>

<template>
  <div
    v-show="calc.open"
    ref="panelEl"
    class="calc-panel"
    :style="{ left: calc.x + 'px', top: calc.y + 'px', width: calc.w + 'px', height: calc.h + 'px' }"
  >
    <div class="calc-head" @pointerdown="startDrag">
      <span class="calc-grip">⋮⋮</span>
      <span class="calc-title">Graphing Calculator</span>
      <span class="right calc-actions">
        <button class="calc-btn" title="Clear all expressions" @click="reset">Reset</button>
        <button class="calc-btn close" title="Close (calculator stays saved)" @click="closeCalc">✕</button>
      </span>
    </div>

    <div class="calc-body">
      <div ref="mountEl" class="calc-mount" />
      <div v-if="loading" class="calc-status">Loading Desmos…</div>
      <div v-else-if="error" class="calc-status err">
        {{ error }}<br /><span class="muted small">Check your connection and reopen.</span>
      </div>
    </div>

    <div class="calc-resize" title="Drag to resize" @pointerdown="startResize" />
  </div>
</template>

<style scoped>
.calc-panel {
  position: fixed;
  z-index: 60;
  display: flex;
  flex-direction: column;
  background: var(--panel);
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.6);
  overflow: hidden;
}
.calc-head {
  display: flex;
  align-items: center;
  gap: 9px;
  height: 34px;
  padding: 0 8px 0 11px;
  background: var(--panel-2);
  border-bottom: 1px solid var(--border);
  cursor: grab;
  user-select: none;
  flex: none;
}
.calc-head:active {
  cursor: grabbing;
}
.calc-grip {
  color: var(--faint);
  font-size: 12px;
  letter-spacing: -2px;
}
.calc-title {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}
.calc-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}
.calc-btn {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--muted);
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.05em;
  padding: 3px 8px;
  border-radius: 3px;
  cursor: pointer;
}
.calc-btn:hover {
  color: var(--text);
  border-color: var(--border-strong);
  background: var(--elev);
}
.calc-btn.close {
  padding: 3px 7px;
}
.calc-btn.close:hover {
  color: var(--bad);
  border-color: #4a2a2a;
}
.calc-body {
  position: relative;
  flex: 1;
  min-height: 0;
  background: #fff;
}
.calc-mount {
  position: absolute;
  inset: 0;
}
.calc-status {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: var(--panel);
  color: var(--muted);
  font-family: var(--mono);
  font-size: 12px;
  text-align: center;
  padding: 16px;
}
.calc-status.err {
  color: var(--bad);
}
.calc-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 16px;
  height: 16px;
  cursor: nwse-resize;
  z-index: 2;
  background: linear-gradient(
    135deg,
    transparent 0 50%,
    var(--border-strong) 50% 60%,
    transparent 60% 72%,
    var(--border-strong) 72% 82%,
    transparent 82%
  );
}
</style>
