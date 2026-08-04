import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './style.css'
import 'katex/dist/katex.min.css'

import Dashboard from './views/Dashboard.vue'
import Build from './views/Build.vue'
import Session from './views/Session.vue'
import Mistakes from './views/Mistakes.vue'
import Analytics from './views/Analytics.vue'
import Browse from './views/Browse.vue'
import Settings from './views/Settings.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'dashboard', component: Dashboard },
    { path: '/build', name: 'build', component: Build },
    { path: '/session', name: 'session', component: Session },
    { path: '/mistakes', name: 'mistakes', component: Mistakes },
    { path: '/analytics', name: 'analytics', component: Analytics },
    { path: '/browse', name: 'browse', component: Browse },
    { path: '/settings', name: 'settings', component: Settings },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

createApp(App).use(router).mount('#app')
