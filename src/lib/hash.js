// Deterministic content hash. The API's own `id` field has duplicates, so we
// derive a stable key from the question content to track mistakes reliably.
export function fnv1a(str) {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0
  }
  return ('0000000' + h.toString(16)).slice(-8)
}

// A second pass over a rotated string reduces collisions across ~2500 items.
export function contentKey(section, prompt, choices) {
  const choiceStr = Object.keys(choices || {})
    .sort()
    .map((k) => k + ':' + choices[k])
    .join('|')
  const base = section + '::' + (prompt || '') + '::' + choiceStr
  return fnv1a(base) + fnv1a(base.split('').reverse().join(''))
}
