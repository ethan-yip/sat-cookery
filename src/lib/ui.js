import { reactive } from 'vue'

// Global UI overlays (command palette, shortcuts help).
export const ui = reactive({
  palette: false,
  help: false,
})

export function openPalette() {
  ui.palette = true
}
export function closeOverlays() {
  ui.palette = false
  ui.help = false
}
