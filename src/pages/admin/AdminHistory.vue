<script setup>
import { ref, onMounted } from 'vue'
import { db, bif } from '../../lib/admin.js'

const emit = defineEmits(['notify'])
const rows = ref([])

onMounted(async () => {
  const { data, error } = await db.from('price_history').select('*').order('changed_at', { ascending: false }).limit(200)
  if (error) return emit('notify', error.message, true)
  rows.value = data
})
</script>

<template>
  <div class="card" style="overflow-x: auto">
    <p v-if="!rows.length">Aucun changement de prix pour le moment.</p>
    <table v-else>
      <thead><tr><th>Date</th><th>Produit</th><th>Ancien</th><th>Nouveau</th><th>Par</th></tr></thead>
      <tbody>
        <tr v-for="r in rows" :key="r.id">
          <td>{{ new Date(r.changed_at).toLocaleString('fr-FR') }}</td>
          <td>{{ r.product_name }}</td>
          <td>{{ r.old_price == null ? '—' : bif(r.old_price) }}</td>
          <td><strong>{{ bif(r.new_price) }}</strong></td>
          <td>{{ r.changed_by_email || '—' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
