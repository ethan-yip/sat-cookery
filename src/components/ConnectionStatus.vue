<script setup>
import { connStatus } from '../lib/store.js'
</script>

<template>
  <span class="conn" :class="connStatus.level" :title="connStatus.text">
    <span class="dot" :class="connStatus.dot" />
    <span class="conn-text">{{ connStatus.text }}</span>
  </span>
</template>

<style scoped>
.conn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
}
.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--muted);
  flex: none;
}
.dot.good {
  background: var(--good);
  box-shadow: 0 0 0 3px rgba(63, 185, 80, 0.15);
}
.dot.bad {
  background: var(--bad);
  box-shadow: 0 0 0 3px rgba(239, 83, 80, 0.15);
}
.dot.warn {
  background: var(--warn);
  box-shadow: 0 0 0 3px rgba(224, 165, 43, 0.15);
}
.dot.muted {
  background: var(--faint);
}
.checking .dot,
.syncing .dot {
  animation: pulse 1s ease-in-out infinite;
}
@keyframes pulse {
  50% {
    opacity: 0.3;
  }
}
</style>
