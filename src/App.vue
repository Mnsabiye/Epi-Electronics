<script setup>
import { ref, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from './components/NavBar.vue'
import AppFooter from './components/AppFooter.vue'
import WhatsAppButton from './components/WhatsAppButton.vue'
import { loadCatalogue, settings } from './data/store.js'

const route = useRoute()
const ready = ref(false)
const routed = ref(false)
useRouter().isReady().then(() => (routed.value = true))

// The public site waits for live prices before rendering; the admin area does not need them.
let loading = false
watchEffect(async () => {
  if (!routed.value || route.meta.admin || ready.value || loading) return
  loading = true
  await loadCatalogue()
  ready.value = true
  loading = false
})
</script>

<template>
  <div id="app">
    <router-view v-if="routed && route.meta.admin" />
    <template v-else-if="routed && ready">
      <NavBar />
      <div v-if="settings.announcement.enabled && settings.announcement.text" class="mt-16 -mb-16 bg-primary text-on-primary text-center text-sm font-semibold px-4 py-2">
        {{ settings.announcement.text }}
      </div>
      <router-view />
      <AppFooter />
      <WhatsAppButton />
    </template>
    <p v-else class="m-auto text-sm text-on-surface-variant">Chargement…</p>
  </div>
</template>

<style>
/* Global styles are imported in main.js */
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
</style>
