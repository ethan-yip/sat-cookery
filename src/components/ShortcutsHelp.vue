<script setup>
import { ui, closeOverlays } from '../lib/ui.js'

const groups = [
  {
    title: 'Navigation',
    rows: [
      { desc: 'Command palette', keys: ['⌘', 'K'] },
      { desc: 'Dashboard', keys: ['g', 'd'] },
      { desc: 'Practice', keys: ['g', 'p'] },
      { desc: 'Mistakes', keys: ['g', 'm'] },
      { desc: 'Analytics', keys: ['g', 'a'] },
      { desc: 'Browse', keys: ['g', 'b'] },
      { desc: 'Settings', keys: ['g', 's'] },
    ],
  },
  {
    title: 'In a practice set',
    rows: [
      { desc: 'Select choice', keys: ['A', '–', 'D'] },
      { desc: 'Select choice', keys: ['1', '–', '4'] },
      { desc: 'Check / Next', keys: ['↵'] },
      { desc: 'Next / Prev', keys: ['→', '←'] },
      { desc: 'Flag question', keys: ['f'] },
      { desc: 'Graphing calculator (math)', keys: ['⌘', 'K'] },
    ],
  },
  {
    title: 'General',
    rows: [
      { desc: 'This help', keys: ['?'] },
      { desc: 'Close overlay', keys: ['esc'] },
    ],
  },
]
</script>

<template>
  <div v-if="ui.help" class="overlay" @click.self="closeOverlays">
    <div class="help">
      <div class="flex mb">
        <h3 style="margin: 0">Keyboard shortcuts</h3>
        <button class="right btn ghost sm" @click="closeOverlays">esc</button>
      </div>
      <div class="help-grid">
        <div v-for="g in groups" :key="g.title">
          <h3>{{ g.title }}</h3>
          <div v-for="r in g.rows" :key="r.desc + r.keys.join()" class="help-row">
            <span>{{ r.desc }}</span>
            <span class="keys">
              <template v-for="(k, i) in r.keys" :key="i">
                <span v-if="k === '–' || k === '/'" class="faint">{{ k }}</span>
                <kbd v-else>{{ k }}</kbd>
              </template>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
