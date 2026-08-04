<script setup>
import { computed } from 'vue'
import { SECTIONS, DOMAINS, DIFFICULTIES } from '../lib/questions.js'

const props = defineProps({
  sections: { type: Array, default: () => [] },
  domains: { type: Array, default: () => [] },
  difficulties: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:sections', 'update:domains', 'update:difficulties'])

const sectionList = Object.keys(SECTIONS)

// Domains available depend on which sections are active (all if none selected).
const availableDomains = computed(() => {
  const secs = props.sections.length ? props.sections : sectionList
  return secs.flatMap((s) => DOMAINS[s].map((d) => ({ section: s, domain: d })))
})

function toggle(list, val, event) {
  const next = list.includes(val) ? list.filter((x) => x !== val) : [...list, val]
  emit(event, next)
}
function toggleSection(s) {
  const next = props.sections.includes(s)
    ? props.sections.filter((x) => x !== s)
    : [...props.sections, s]
  emit('update:sections', next)
  // Drop domains that no longer belong to a selected section.
  if (next.length) {
    const allowed = new Set(next.flatMap((x) => DOMAINS[x]))
    emit('update:domains', props.domains.filter((d) => allowed.has(d)))
  }
}
</script>

<template>
  <div>
    <label class="fld">Section</label>
    <div class="chips mb">
      <div
        v-for="s in sectionList"
        :key="s"
        class="chip"
        :class="{ on: sections.includes(s) }"
        @click="toggleSection(s)"
      >
        {{ SECTIONS[s] }}
      </div>
    </div>

    <label class="fld">Domain / question type</label>
    <div class="chips mb">
      <div
        v-for="d in availableDomains"
        :key="d.section + d.domain"
        class="chip"
        :class="{ on: domains.includes(d.domain) }"
        @click="toggle(domains, d.domain, 'update:domains')"
      >
        {{ d.domain }}
      </div>
    </div>

    <label class="fld">Difficulty</label>
    <div class="chips">
      <div
        v-for="d in DIFFICULTIES"
        :key="d"
        class="chip diff"
        :class="{ on: difficulties.includes(d) }"
        @click="toggle(difficulties, d, 'update:difficulties')"
      >
        {{ d }}
      </div>
    </div>
  </div>
</template>
