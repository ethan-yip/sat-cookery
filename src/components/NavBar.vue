<script setup>
import ConnectionStatus from './ConnectionStatus.vue'
</script>

<template>
  <nav class="nav">
    <RouterLink to="/" class="brand"><span class="mark" />SAT Cookery</RouterLink>
    <RouterLink class="link" to="/">Dashboard</RouterLink>
    <RouterLink class="link" to="/build">Practice</RouterLink>
    <RouterLink class="link" to="/mistakes">Mistakes</RouterLink>
    <RouterLink class="link" to="/analytics">Analytics</RouterLink>
    <RouterLink class="link" to="/browse">Browse</RouterLink>
    <span class="spacer" />
    <RouterLink class="sync" to="/settings" title="Sync status — click for details">
      <ConnectionStatus />
    </RouterLink>
    <RouterLink class="link" to="/settings">Settings</RouterLink>
  </nav>
</template>
