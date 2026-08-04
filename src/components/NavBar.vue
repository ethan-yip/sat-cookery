<script setup>
import { cloudEnabled, signedIn, state } from '../lib/store.js'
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
    <span class="sync">
      <span v-if="state.syncing" class="tag">Syncing</span>
      <span v-else-if="cloudEnabled && signedIn" class="tag good">Synced</span>
      <span v-else-if="cloudEnabled" class="tag">Local</span>
    </span>
    <RouterLink class="link" to="/settings">Settings</RouterLink>
  </nav>
</template>
