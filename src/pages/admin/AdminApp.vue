<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { db } from '../../lib/admin.js'
import AdminProducts from './AdminProducts.vue'
import AdminCategories from './AdminCategories.vue'
import AdminSettings from './AdminSettings.vue'
import AdminHistory from './AdminHistory.vue'
import './admin.css'

const state = ref('loading') // loading | signedOut | notStaff | ready
const user = ref(null)
const login = reactive({ email: '', password: '', busy: false, error: '' })
const tabs = { products: ['Produits', AdminProducts], categories: ['Catégories', AdminCategories], settings: ['Réglages', AdminSettings], history: ['Historique des prix', AdminHistory] }
const tab = ref('products')
const message = ref(null)
let timer

function notify(text, error = false) {
  message.value = { text, error }
  clearTimeout(timer)
  timer = setTimeout(() => (message.value = null), error ? 8000 : 3000)
}

async function check(session) {
  user.value = session?.user ?? null
  if (!user.value) return (state.value = 'signedOut')
  const { data, error } = await db.rpc('is_staff')
  state.value = !error && data === true ? 'ready' : 'notStaff'
}

async function signIn() {
  login.busy = true
  login.error = ''
  const { data, error } = await db.auth.signInWithPassword({ email: login.email.trim(), password: login.password })
  login.busy = false
  if (error) return (login.error = 'Connexion refusée : vérifiez l’adresse e-mail et le mot de passe.')
  login.password = ''
  await check(data.session)
}

async function signOut() {
  await db.auth.signOut()
  await check(null)
}

let robots, listener
onMounted(async () => {
  robots = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex, nofollow' })
  document.head.appendChild(robots)
  listener = db.auth.onAuthStateChange((event) => event === 'SIGNED_OUT' && (state.value = 'signedOut')).data.subscription
  const { data } = await db.auth.getSession()
  await check(data.session)
})
onUnmounted(() => {
  robots?.remove()
  listener?.unsubscribe()
})
</script>

<template>
  <div class="adm">
    <div class="wrap">
      <p v-if="state === 'loading'">Chargement…</p>

      <form v-else-if="state === 'signedOut'" class="card" style="max-width: 360px; margin: 10vh auto" @submit.prevent="signIn">
        <h1 class="text-xl font-bold mb-4">EPI Electronics — Espace équipe</h1>
        <label for="email">Adresse e-mail</label>
        <input id="email" v-model="login.email" type="email" required autocomplete="username" class="mb-3" />
        <label for="password">Mot de passe</label>
        <input id="password" v-model="login.password" type="password" required autocomplete="current-password" />
        <p v-if="login.error" class="text-red-700 mt-2">{{ login.error }}</p>
        <button class="primary mt-4 w-full" :disabled="login.busy">{{ login.busy ? 'Connexion…' : 'Se connecter' }}</button>
        <p class="mt-3 text-xs text-slate-500">Mot de passe oublié ? Demandez à votre administrateur.</p>
      </form>

      <div v-else-if="state === 'notStaff'" class="card" style="max-width: 420px; margin: 10vh auto">
        <p class="mb-3">Le compte {{ user.email }} n’est pas autorisé à gérer le site.</p>
        <button @click="signOut">Se déconnecter</button>
      </div>

      <template v-else>
        <header class="row justify-between mb-3">
          <h1 class="text-xl font-bold">Gestion du site</h1>
          <div class="row">
            <span class="text-slate-500">{{ user.email }}</span>
            <a href="/" target="_blank" class="underline">Voir le site</a>
            <button @click="signOut">Se déconnecter</button>
          </div>
        </header>
        <nav class="row mb-3">
          <button v-for="(t, key) in tabs" :key="key" :class="{ primary: tab === key }" @click="tab = key">{{ t[0] }}</button>
        </nav>
        <component :is="tabs[tab][1]" @notify="notify" />
      </template>
    </div>
    <div v-if="message" class="msg" :class="{ error: message.error }" role="status">{{ message.text }}</div>
  </div>
</template>
