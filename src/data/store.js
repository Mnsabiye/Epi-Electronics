// Live catalogue and site settings, read from Supabase.
// Plain fetch keeps the public site light; the admin area uses supabase-js.
import { reactive } from 'vue'
import { SUPABASE_URL, SUPABASE_KEY } from '../lib/config.js'
import { productCategories, setCatalogue } from './products.js'

export const settings = reactive({
  contact: { whatsapp: '25767405262', phone: '+257 67 40 52 62', email: 'commercial@epielectronics.store' },
  announcement: { enabled: false, text: '' },
  quote_lines: []
})

export const waLink = (text = '') =>
  `https://wa.me/${settings.contact.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`

async function get(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_KEY },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000)
  })
  if (!res.ok) throw new Error(`Supabase ${res.status}`)
  return res.json()
}

const fromRow = (r) => ({
  ...(r.extra || {}),
  id: r.id,
  slug: r.slug,
  category: r.category_id,
  ref: r.ref || '',
  brand: r.brand || '',
  brandLabel: r.brand_label || r.brand || '',
  name: r.name,
  description: r.short_description || '',
  longDescription: r.long_description || '',
  price: r.show_price ? r.price : null,
  priceNote: r.price_note || '',
  currency: r.currency,
  inStock: r.in_stock,
  stockBadge: r.in_stock ? r.stock_badge || 'En Stock Bujumbura' : 'Rupture de stock',
  hub: r.hub || 'bujumbura',
  cpuTag: r.cpu_tag || '',
  ramTag: r.ram_tag || '',
  warrantyMonths: r.warranty_months,
  featuredHome: r.featured_home,
  homeCategory: r.home_category,
  specs: r.specs || [],
  homeSpecs: r.home_specs?.length ? r.home_specs : undefined,
  features: r.features || [],
  images: r.images || []
})

export async function loadCatalogue() {
  try {
    const [cats, prods, rows] = await Promise.all([
      get('categories?select=*&order=sort_order'),
      get('products?select=*&published=eq.true&order=sort_order'),
      get('site_settings?select=key,value')
    ])
    for (const { key, value } of rows) settings[key] = value
    setCatalogue(
      cats.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        shortTitle: c.short_title,
        badge: c.badge,
        icon: c.icon,
        description: c.description,
        heroImage: c.hero_image,
        products: prods.filter((p) => p.category_id === c.id).map(fromRow)
      }))
    )
  } catch (err) {
    // Database unreachable: keep the catalogue browsable but never show a possibly outdated price.
    console.warn('Catalogue indisponible', err)
    setCatalogue(
      Object.values(productCategories).map((c) => ({
        ...c,
        products: c.products.map((p) => ({ ...p, price: null }))
      }))
    )
  }
}
