<script setup>
import { ref } from 'vue'
import {
  cloudEnabled,
  signedIn,
  state,
  signIn,
  signUp,
  signOut,
  exportData,
  clearAll,
} from '../lib/store.js'
import { loadBank } from '../lib/questions.js'

const email = ref('')
const password = ref('')
const msg = ref('')
const busy = ref(false)

async function doSignIn() {
  busy.value = true
  msg.value = ''
  try {
    await signIn(email.value, password.value)
    msg.value = 'Signed in — syncing.'
  } catch (e) {
    msg.value = e.message
  } finally {
    busy.value = false
  }
}
async function doSignUp() {
  busy.value = true
  msg.value = ''
  try {
    await signUp(email.value, password.value)
    msg.value = 'Account created. If email confirmation is on, confirm then sign in.'
  } catch (e) {
    msg.value = e.message
  } finally {
    busy.value = false
  }
}

function download() {
  const blob = new Blob([exportData()], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'sat-cookery-backup.json'
  a.click()
}

async function reset() {
  if (!confirm('Erase ALL attempts and flags? This cannot be undone.')) return
  await clearAll()
  msg.value = 'All progress cleared.'
}

async function refreshBank() {
  await loadBank(true)
  msg.value = 'Question bank refreshed.'
}
</script>

<template>
  <div>
    <h1>Settings</h1>

    <div class="card mt">
      <h2>Sync</h2>
      <p v-if="!cloudEnabled" class="muted small">
        Cloud sync is off. All progress is stored in this browser. To sync across devices, set
        <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in your environment
        and redeploy — see the README.
      </p>
      <template v-else>
        <div v-if="signedIn" class="flex wrap">
          <span class="tag good">Synced</span>
          <span class="mono small muted">{{ state.user.email }}</span>
          <button class="right btn ghost sm" @click="signOut">Sign out</button>
        </div>
        <div v-else>
          <p class="muted small">Sign in to sync your progress to Supabase.</p>
          <div class="grid cols-2">
            <div><label class="fld">Email</label><input type="email" v-model="email" /></div>
            <div><label class="fld">Password</label><input type="password" v-model="password" /></div>
          </div>
          <div class="btn-row mt">
            <button class="btn primary" :disabled="busy" @click="doSignIn">Sign in</button>
            <button class="btn" :disabled="busy" @click="doSignUp">Create account</button>
          </div>
        </div>
      </template>
      <p v-if="msg" class="small mt" style="color: var(--accent)">{{ msg }}</p>
    </div>

    <div class="card mt">
      <h2>Data</h2>
      <div class="btn-row">
        <button class="btn" @click="download">Export backup</button>
        <button class="btn" @click="refreshBank">Refresh question bank</button>
        <button class="btn danger" @click="reset">Erase all progress</button>
      </div>
      <p class="muted small mt mono">
        {{ state.attempts.length }} attempts · {{ Object.keys(state.flags).length }} flagged/noted
      </p>
    </div>

    <div class="card mt">
      <h2>About</h2>
      <p class="muted small">
        SAT Cookery — personal practice terminal. Question bank snapshotted from the source API and
        bundled locally. Math rendered with KaTeX.
      </p>
    </div>
  </div>
</template>
