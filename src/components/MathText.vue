<script setup>
import { computed } from 'vue'
import katex from 'katex'

const props = defineProps({
  text: { type: String, default: '' },
  inline: { type: Boolean, default: false },
})

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

// Light markdown for the non-math segments.
function markdown(s) {
  let h = escapeHtml(s)
  // Restore simple superscript/subscript tags from the source (escaped above).
  h = h.replace(/&lt;(\/?)(sup|sub)&gt;/g, '<$1$2>')
  h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  h = h.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
  h = h.replace(/`([^`]+)`/g, '<code>$1</code>')
  h = h.replace(/\n/g, '<br>')
  return h
}

function renderMath(tex, display) {
  try {
    return katex.renderToString(tex, {
      displayMode: display,
      throwOnError: false,
      strict: false,
    })
  } catch {
    return escapeHtml(tex)
  }
}

// Match, in priority order: $$..$$, \[..\], \(..\), $..$
const MATH_RE = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/g

const html = computed(() => {
  const src = props.text || ''
  let out = ''
  let last = 0
  let m
  MATH_RE.lastIndex = 0
  while ((m = MATH_RE.exec(src)) !== null) {
    out += markdown(src.slice(last, m.index))
    if (m[1] !== undefined) out += renderMath(m[1], true)
    else if (m[2] !== undefined) out += renderMath(m[2], true)
    else if (m[3] !== undefined) out += renderMath(m[3], false)
    else if (m[4] !== undefined) out += renderMath(m[4], false)
    last = m.index + m[0].length
  }
  out += markdown(src.slice(last))
  return out
})
</script>

<template>
  <component :is="inline ? 'span' : 'div'" class="mathtext" v-html="html" />
</template>
