// Supabase client for the staff area only (loaded with the /admin chunk).
import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_KEY } from './config.js'

export const db = createClient(SUPABASE_URL, SUPABASE_KEY)

export const slugify = (text) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const bif = (n) => (n == null ? 'Sur devis' : `${Number(n).toLocaleString('fr-FR')} BIF`)

// "2 850 000" -> 2850000, "" -> null, anything else -> NaN
export function parsePrice(input) {
  const raw = String(input ?? '').replace(/[\s.,']/g, '')
  if (!raw) return null
  return /^\d+$/.test(raw) ? Number(raw) : NaN
}

// Guard against typos such as a missing or extra zero.
export function confirmPrice(name, before, after) {
  if (before && after != null && (after > before * 1.5 || after < before * 0.5)) {
    return window.confirm(`Grand changement de prix pour « ${name} » :\n${bif(before)} → ${bif(after)}\nConfirmer ?`)
  }
  return true
}

// Resize phone photos before upload (several MB -> a few hundred KB).
export async function uploadImage(file, folder) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error(`Format non pris en charge : ${file.name}. Utilisez JPG, PNG ou WebP.`)
  })
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const encode = (type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.82))
  let blob = await encode('image/webp')
  if (blob?.type !== 'image/webp') blob = await encode('image/jpeg')
  const path = `${folder}/${crypto.randomUUID()}.${blob.type.split('/')[1]}`
  const { error } = await db.storage.from('product-images').upload(path, blob, {
    contentType: blob.type,
    cacheControl: '31536000'
  })
  if (error) throw error
  return db.storage.from('product-images').getPublicUrl(path).data.publicUrl
}
