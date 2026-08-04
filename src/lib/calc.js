import { reactive, watch } from 'vue'

// Floating Desmos graphing calculator — mirrors the SAT Bluebook tool: a
// draggable, resizable panel you toggle open while working math questions.

const STORE_KEY = 'satc:calc'
const DEFAULT = { open: false, x: null, y: null, w: 420, h: 600 }

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}')
    return { ...DEFAULT, ...raw, open: false } // never auto-open on load
  } catch {
    return { ...DEFAULT }
  }
}

export const calc = reactive(load())

// Persist geometry (not the transient `open` flag).
watch(
  () => [calc.x, calc.y, calc.w, calc.h],
  () => {
    try {
      localStorage.setItem(
        STORE_KEY,
        JSON.stringify({ x: calc.x, y: calc.y, w: calc.w, h: calc.h })
      )
    } catch {
      /* ignore quota / private-mode errors */
    }
  }
)

// Place the panel toward the right edge the first time it's opened.
function ensurePlaced() {
  if (calc.x != null && calc.y != null) return
  const vw = window.innerWidth
  calc.x = Math.max(16, vw - calc.w - 28)
  calc.y = 84
}

export function openCalc() {
  ensurePlaced()
  calc.open = true
}
export function closeCalc() {
  calc.open = false
}
export function toggleCalc() {
  if (calc.open) closeCalc()
  else openCalc()
}

// Lazily load the Desmos API script (only when the calculator is first opened).
const DESMOS_KEY = import.meta.env.VITE_DESMOS_API_KEY || 'dcb31709b452b1cf9dc26972add0fda6'
const DESMOS_SRC = `https://www.desmos.com/api/v1.11/calculator.js?apiKey=${DESMOS_KEY}`

let desmosPromise = null
export function loadDesmos() {
  if (typeof window !== 'undefined' && window.Desmos) return Promise.resolve(window.Desmos)
  if (desmosPromise) return desmosPromise
  desmosPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = DESMOS_SRC
    s.async = true
    s.onload = () => resolve(window.Desmos)
    s.onerror = () => {
      desmosPromise = null
      reject(new Error('Failed to load the Desmos calculator.'))
    }
    document.head.appendChild(s)
  })
  return desmosPromise
}
