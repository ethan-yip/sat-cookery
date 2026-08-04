<script setup>
import { openPalette, ui } from '../lib/ui.js'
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
    <button class="navbtn" title="Command palette" @click="openPalette">
      <kbd>⌘K</kbd>
    </button>
    <button class="navbtn" title="Keyboard shortcuts" @click="ui.help = true">?</button>
    <RouterLink class="link" to="/settings">Settings</RouterLink>
  </nav>
</template>
