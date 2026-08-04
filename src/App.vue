<script setup>
import { onMounted, ref } from 'vue'
import NavBar from './components/NavBar.vue'
import { loadBank, bank } from './lib/questions.js'
import { initStore } from './lib/store.js'
import { restoreSession } from './lib/practice.js'

const booting = ref(true)

onMounted(async () => {
  restoreSession()
  await Promise.all([loadBank(), initStore()])
  booting.value = false
})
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
</template>
