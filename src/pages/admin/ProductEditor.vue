<script setup>
import { ref, reactive } from 'vue'
import { db, slugify, parsePrice, confirmPrice, uploadImage } from '../../lib/admin.js'

const props = defineProps({ product: Object, categories: Array, nextOrder: Number })
const emit = defineEmits(['close', 'notify'])
const isNew = !props.product.id
const p = props.product

const form = reactive({
  name: p.name || '',
  ref: p.ref || '',
  brand: p.brand || '',
  category_id: p.category_id || props.categories[0]?.id,
  price: p.price ?? '',
  show_price: p.show_price ?? true,
  price_note: p.price_note || '',
  short_description: p.short_description || '',
  long_description: p.long_description || '',
  in_stock: p.in_stock ?? true,
  stock_badge: p.stock_badge || 'En Stock Bujumbura',
  hub: p.hub || 'bujumbura',
  warranty_months: p.warranty_months ?? 12,
  cpu_tag: p.cpu_tag || '',
  ram_tag: p.ram_tag || '',
  featured_home: p.featured_home ?? false,
  published: p.published ?? true,
  features: (p.features || []).join('\n'),
  specs: (p.specs || []).map((s) => ({ ...s })),
  images: (p.images || []).map((i) => ({ ...i }))
})
const busy = ref(false)
const folder = p.id || crypto.randomUUID()

async function addPhotos(event) {
  const files = [...event.target.files]
  event.target.value = ''
  busy.value = true
  try {
    for (const file of files) form.images.push({ src: await uploadImage(file, folder), alt: form.name })
  } catch (error) {
    emit('notify', error.message, true)
  }
  busy.value = false
}

const makeMain = (i) => form.images.unshift(...form.images.splice(i, 1))

async function save() {
  const price = parsePrice(form.price)
  if (Number.isNaN(price)) return emit('notify', 'Prix invalide : chiffres uniquement.', true)
  if (!isNew && !confirmPrice(form.name, p.price, price)) return
  const specs = form.specs.filter((s) => s.label && s.value).map((s) => ({ ...s, icon: s.icon || 'check_circle' }))
  const row = {
    ...form,
    name: form.name.trim(),
    price,
    warranty_months: form.warranty_months === '' ? null : form.warranty_months,
    brand_label: form.brand === p.brand ? p.brand_label : form.brand,
    features: form.features.split('\n').map((f) => f.trim()).filter(Boolean),
    specs,
    // The home page shows the first two specs; keep them in step with edits.
    home_specs: specs.slice(0, 2).map(({ label, value }) => ({ label, value }))
  }
  busy.value = true
  let query
  if (isNew) {
    const slug = slugify(row.name)
    query = db.from('products').insert({ ...row, id: slug, slug, sort_order: props.nextOrder })
  } else {
    // updated_at check: refuse to overwrite a colleague's change made meanwhile.
    query = db.from('products').update(row).eq('id', p.id).eq('updated_at', p.updated_at)
  }
  const { data, error } = await query.select()
  busy.value = false
  if (error) return emit('notify', error.code === '23505' ? 'Un produit porte déjà ce nom.' : `Échec : ${error.message}`, true)
  if (!data.length) return emit('notify', 'Ce produit a été modifié par quelqu’un d’autre. Revenez à la liste et réessayez.', true)
  emit('notify', 'Produit enregistré. Il est en ligne.')
  emit('close', true)
}

async function remove() {
  if (!window.confirm(`Supprimer définitivement « ${p.name} » ? Cette action est irréversible. Pour le retirer temporairement, décochez plutôt « Visible ».`)) return
  const { error } = await db.from('products').delete().eq('id', p.id)
  if (error) return emit('notify', `Échec : ${error.message}`, true)
  emit('notify', 'Produit supprimé.')
  emit('close', true)
}
</script>

<template>
  <form @submit.prevent="save">
    <div class="row justify-between mb-3">
      <button type="button" @click="emit('close', false)">← Retour</button>
      <h2 class="font-bold text-lg">{{ isNew ? 'Nouveau produit' : p.name }}</h2>
    </div>

    <div class="card">
      <h3 class="font-bold mb-2">Photos</h3>
      <div class="row mb-2">
        <div v-for="(img, i) in form.images" :key="img.src" class="thumb">
          <img :src="img.src" :alt="img.alt" />
          <div>
            <button v-if="i > 0" type="button" @click="makeMain(i)">Principale</button>
            <span v-else class="text-xs font-bold">Photo principale</span>
            <button type="button" class="danger" aria-label="Retirer la photo" @click="form.images.splice(i, 1)">✕</button>
          </div>
        </div>
      </div>
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Ajouter des photos" :disabled="busy" @change="addPhotos" />
    </div>

    <div class="card">
      <div class="grid2">
        <div><label>Nom *</label><input v-model="form.name" required /></div>
        <div><label>Catégorie</label><select v-model="form.category_id"><option v-for="c in categories" :key="c.id" :value="c.id">{{ c.title }}</option></select></div>
        <div><label>Marque *</label><input v-model="form.brand" required /></div>
        <div><label>Référence</label><input v-model="form.ref" /></div>
        <div><label>Prix (BIF) — vide = sur devis</label><input v-model="form.price" inputmode="numeric" /></div>
        <div><label>Note sous le prix</label><input v-model="form.price_note" /></div>
        <div><label>Mention de stock</label><input v-model="form.stock_badge" /></div>
        <div><label>Lieu du stock</label><select v-model="form.hub"><option value="bujumbura">Bujumbura</option><option value="gitega">Gitega & Ngozi</option><option value="express">Commande express</option></select></div>
        <div><label>Garantie (mois)</label><input v-model.number="form.warranty_months" type="number" min="0" /></div>
        <div><label>Filtre processeur</label><select v-model="form.cpu_tag"><option value="">—</option><option>i5</option><option>i7</option><option>ryzen</option><option>xeon</option></select></div>
        <div><label>Filtre mémoire</label><select v-model="form.ram_tag"><option value="">—</option><option>8GB</option><option>16GB</option><option>32GB</option><option>64GB</option></select></div>
      </div>
      <div class="row">
        <label class="check"><input v-model="form.show_price" type="checkbox" /> Afficher le prix</label>
        <label class="check"><input v-model="form.in_stock" type="checkbox" /> En stock</label>
        <label class="check"><input v-model="form.featured_home" type="checkbox" /> En vedette sur l’accueil</label>
        <label class="check"><input v-model="form.published" type="checkbox" /> Visible sur le site</label>
      </div>
    </div>

    <div class="card">
      <label>Description courte</label><textarea v-model="form.short_description" rows="2" class="mb-3"></textarea>
      <label>Description détaillée</label><textarea v-model="form.long_description" rows="5" class="mb-3"></textarea>
      <label>Points forts (un par ligne)</label><textarea v-model="form.features" rows="5"></textarea>
    </div>

    <div class="card">
      <h3 class="font-bold mb-2">Caractéristiques</h3>
      <div v-for="(s, i) in form.specs" :key="i" class="grid2">
        <input v-model="s.label" placeholder="Ex. Processeur" aria-label="Libellé" />
        <input v-model="s.value" placeholder="Ex. Intel Core i5" aria-label="Valeur" />
        <button type="button" class="danger" @click="form.specs.splice(i, 1)">Retirer</button>
      </div>
      <button type="button" @click="form.specs.push({ label: '', value: '', icon: '' })">+ Ajouter une caractéristique</button>
    </div>

    <div class="row justify-between">
      <button class="primary" :disabled="busy">{{ busy ? 'Patientez…' : 'Enregistrer' }}</button>
      <button v-if="!isNew" type="button" class="danger" @click="remove">Supprimer</button>
    </div>
  </form>
</template>
