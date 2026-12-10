<script setup>
import { ref, onMounted } from 'vue'
import { db, uploadImage } from '../../lib/admin.js'

const emit = defineEmits(['notify'])
const categories = ref([])

onMounted(async () => {
  const { data, error } = await db.from('categories').select('*').order('sort_order')
  if (error) return emit('notify', error.message, true)
  categories.value = data
})

async function changeImage(c, event) {
  const file = event.target.files[0]
  if (!file) return
  try {
    c.hero_image = await uploadImage(file, `categories/${c.id}`)
  } catch (error) {
    emit('notify', error.message, true)
  }
}

async function save(c) {
  const { id, title, short_title, badge, description, hero_image } = c
  const { error } = await db.from('categories').update({ title, short_title, badge, description, hero_image }).eq('id', id)
  emit('notify', error ? `Échec : ${error.message}` : 'Catégorie enregistrée.', !!error)
}
</script>

<template>
  <form v-for="c in categories" :key="c.id" class="card" @submit.prevent="save(c)">
    <div class="grid2">
      <div><label>Titre</label><input v-model="c.title" required /></div>
      <div><label>Titre court (menu)</label><input v-model="c.short_title" /></div>
      <div><label>Étiquette</label><input v-model="c.badge" /></div>
      <div><label>Image</label><input type="file" accept="image/jpeg,image/png,image/webp" @change="changeImage(c, $event)" /></div>
    </div>
    <label>Description</label><textarea v-model="c.description" rows="2" class="mb-3"></textarea>
    <div class="row"><div class="thumb"><img :src="c.hero_image" alt="" /></div><button class="primary">Enregistrer</button></div>
  </form>
</template>
