<script setup>
import { ref, reactive, onMounted } from 'vue'
import { db } from '../../lib/admin.js'

const emit = defineEmits(['notify'])
const form = reactive({ contact: null, announcement: null, quote_lines: null })
const password = ref('')

onMounted(async () => {
  const { data, error } = await db.from('site_settings').select('key,value')
  if (error) return emit('notify', error.message, true)
  for (const { key, value } of data) form[key] = value
})

async function save(key) {
  if (key === 'contact') {
    form.contact.whatsapp = form.contact.whatsapp.replace(/\D/g, '')
    if (form.contact.whatsapp.length < 8) return emit('notify', 'Numéro WhatsApp invalide (avec l’indicatif, ex. 257…).', true)
  }
  const { error } = await db.from('site_settings')
    .upsert({ key, value: form[key], updated_at: new Date().toISOString() })
  emit('notify', error ? `Échec : ${error.message}` : 'Réglage enregistré. Il est en ligne.', !!error)
}

async function changePassword() {
  const { error } = await db.auth.updateUser({ password: password.value })
  if (!error) password.value = ''
  emit('notify', error ? `Échec : ${error.message}` : 'Mot de passe modifié.', !!error)
}
</script>

<template>
  <form v-if="form.contact" class="card" @submit.prevent="save('contact')">
    <h3 class="font-bold mb-2">Coordonnées</h3>
    <div class="grid2">
      <div><label>WhatsApp des commandes (257…)</label><input v-model="form.contact.whatsapp" required inputmode="numeric" /></div>
      <div><label>Téléphone affiché</label><input v-model="form.contact.phone" required /></div>
      <div><label>E-mail affiché</label><input v-model="form.contact.email" type="email" required /></div>
    </div>
    <button class="primary">Enregistrer</button>
  </form>

  <form v-if="form.announcement" class="card" @submit.prevent="save('announcement')">
    <h3 class="font-bold mb-2">Bandeau d’annonce</h3>
    <input v-model="form.announcement.text" class="mb-2" placeholder="Ex. Promotion de fin d’année sur les ordinateurs" aria-label="Texte du bandeau" />
    <div class="row">
      <label class="check"><input v-model="form.announcement.enabled" type="checkbox" /> Afficher sur le site</label>
      <button class="primary">Enregistrer</button>
    </div>
  </form>

  <form v-if="form.quote_lines" class="card" @submit.prevent="save('quote_lines')">
    <h3 class="font-bold mb-2">Prix indicatifs du configurateur de devis (BIF)</h3>
    <div v-for="line in form.quote_lines" :key="line.id" class="grid2">
      <div><label>Ligne</label><input v-model="line.shortLabel" required /></div>
      <div><label>Prix unitaire</label><input v-model.number="line.unitPrice" type="number" min="0" step="1" required /></div>
    </div>
    <button class="primary">Enregistrer</button>
  </form>

  <form class="card" @submit.prevent="changePassword">
    <h3 class="font-bold mb-2">Changer mon mot de passe</h3>
    <div class="grid2">
      <input v-model="password" type="password" minlength="10" required autocomplete="new-password" placeholder="Nouveau mot de passe (10 caractères min.)" aria-label="Nouveau mot de passe" />
      <button class="primary">Modifier</button>
    </div>
  </form>
</template>
