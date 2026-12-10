<script setup>
import { ref, computed, onMounted } from 'vue'
import { db, bif, parsePrice, confirmPrice } from '../../lib/admin.js'
import ProductEditor from './ProductEditor.vue'

const emit = defineEmits(['notify'])
const products = ref([])
const categories = ref([])
const search = ref('')
const category = ref('')
const editing = ref(null) // null = list, {} = new product

async function load() {
  const [p, c] = await Promise.all([
    db.from('products').select('*').order('sort_order'),
    db.from('categories').select('*').order('sort_order')
  ])
  const error = p.error || c.error
  if (error) return emit('notify', error.message, true)
  products.value = p.data.map((x) => ({ ...x, priceInput: x.price ?? '' }))
  categories.value = c.data
}
onMounted(load)

const shown = computed(() => {
  const q = search.value.trim().toLowerCase()
  return products.value.filter((p) =>
    (!category.value || p.category_id === category.value) &&
    (!q || `${p.name} ${p.ref} ${p.brand}`.toLowerCase().includes(q)))
})

async function patch(p, changes, done) {
  const { data, error } = await db.from('products').update(changes).eq('id', p.id).select().single()
  if (error) return emit('notify', `Échec : ${error.message}`, true)
  Object.assign(p, data, { priceInput: data.price ?? '' })
  emit('notify', done)
}

function savePrice(p) {
  const price = parsePrice(p.priceInput)
  if (Number.isNaN(price)) return emit('notify', 'Prix invalide : chiffres uniquement.', true)
  if (price === p.price || !confirmPrice(p.name, p.price, price)) return (p.priceInput = p.price ?? '')
  patch(p, { price }, `Prix enregistré : ${bif(price)}`)
}

function closeEditor(saved) {
  editing.value = null
  if (saved) load()
}
</script>

<template>
  <ProductEditor v-if="editing" :product="editing" :categories="categories" :next-order="products.length"
    @close="closeEditor" @notify="(...a) => emit('notify', ...a)" />
  <template v-else>
    <div class="card grid2" style="margin-bottom: 12px">
      <input v-model="search" type="search" placeholder="Rechercher un produit, une référence…" aria-label="Rechercher" />
      <select v-model="category" aria-label="Catégorie">
        <option value="">Toutes les catégories</option>
        <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.title }}</option>
      </select>
      <button class="primary" @click="editing = {}">+ Nouveau produit</button>
    </div>
    <p class="mb-2 text-slate-500">{{ shown.length }} produit(s). Modifiez un prix puis appuyez sur Entrée (ou quittez le champ).</p>
    <div v-for="p in shown" :key="p.id" class="card item">
      <img :src="p.images?.[0]?.src || '/logo.png'" alt="" />
      <div>
        <strong>{{ p.name }}</strong>
        <div class="text-xs text-slate-500">{{ p.ref }} · {{ bif(p.price) }}{{ p.show_price ? '' : ' (masqué au public)' }}</div>
      </div>
      <input v-model="p.priceInput" inputmode="numeric" :aria-label="`Prix de ${p.name} en BIF`" placeholder="Sur devis"
        @change="savePrice(p)" @keyup.enter="$event.target.blur()" />
      <label class="check"><input type="checkbox" :checked="p.in_stock" @change="patch(p, { in_stock: $event.target.checked }, 'Stock mis à jour')" /> En stock</label>
      <label class="check"><input type="checkbox" :checked="p.published" @change="patch(p, { published: $event.target.checked }, $event.target.checked ? 'Produit visible sur le site' : 'Produit masqué')" /> Visible</label>
      <button @click="editing = p">Modifier</button>
    </div>
  </template>
</template>
