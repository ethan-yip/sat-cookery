<script setup>
import { ref, computed, watch } from 'vue'
import MathText from './MathText.vue'
import { getFlag, setFlag } from '../lib/store.js'

const props = defineProps({
  question: { type: Object, required: true },
  revealed: { type: Boolean, default: false },
  chosen: { type: String, default: null },
  showFlag: { type: Boolean, default: true },
})
const emit = defineEmits(['select'])

const noteOpen = ref(false)
const note = ref('')

const flag = computed(() => getFlag(props.question.key))
const flagged = computed(() => Boolean(flag.value && flag.value.flagged))

watch(
  () => props.question.key,
  () => {
    noteOpen.value = false
    note.value = getFlag(props.question.key)?.note || ''
  },
  { immediate: true }
)

function pick(k) {
  if (props.revealed) return
  emit('select', k)
}
function toggleFlag() {
  setFlag(props.question, { flagged: !flagged.value })
}
function saveNote() {
  setFlag(props.question, { note: note.value })
  noteOpen.value = false
}

function choiceClass(k) {
  if (!props.revealed) return props.chosen === k ? 'selected' : ''
  if (k === props.question.answer) return 'correct'
  if (k === props.chosen) return 'wrong'
  return ''
}
</script>

<template>
  <div class="card" :class="{ flagbar: flagged }">
    <div class="flex wrap mb">
      <span class="tag" :class="question.difficulty.toLowerCase()">{{ question.difficulty }}</span>
      <span class="tag">{{ question.domain }}</span>
      <span class="tag">{{ question.section === 'math' ? 'Math' : 'R&W' }}</span>
      <span class="right" />
      <button
        v-if="showFlag"
        class="btn ghost sm"
        :style="flagged ? 'color:var(--accent);border-color:var(--accent)' : ''"
        @click="toggleFlag"
      >
        {{ flagged ? 'Flagged' : 'Flag for review' }}
      </button>
    </div>

    <div v-if="question.passage" class="passage">
      <MathText :text="question.passage" />
    </div>

    <div class="mb" style="font-size: 15px; line-height: 1.6">
      <MathText :text="question.prompt" />
    </div>

    <div
      v-for="k in question.choiceKeys"
      :key="k"
      class="choice"
      :class="choiceClass(k)"
      @click="pick(k)"
    >
      <div class="key">{{ k }}</div>
      <div><MathText :text="question.choices[k]" /></div>
    </div>

    <div v-if="revealed" class="explanation">
      <div class="flex mb">
        <span class="tag" :class="chosen === question.answer ? 'good' : 'bad'">
          {{ chosen === question.answer ? 'Correct' : 'Incorrect' }}
        </span>
        <span class="label">Answer</span>
        <span class="mono" style="color: var(--good); font-weight: 600">{{ question.answer }}</span>
      </div>
      <MathText v-if="question.explanation" :text="question.explanation" />
      <span v-else class="muted small">No explanation provided.</span>
    </div>

    <div v-if="showFlag" class="mt">
      <button class="btn ghost sm" @click="noteOpen = !noteOpen">
        {{ note ? 'Edit note' : 'Add note' }}
      </button>
      <div v-if="noteOpen" class="mt">
        <textarea v-model="note" rows="2" placeholder="Why did I miss this? What's the pattern?" />
        <div class="btn-row mt">
          <button class="btn primary sm" @click="saveNote">Save note</button>
        </div>
      </div>
      <div v-else-if="note" class="small muted mt">
        <span class="label">Note</span> {{ note }}
      </div>
    </div>
  </div>
</template>
