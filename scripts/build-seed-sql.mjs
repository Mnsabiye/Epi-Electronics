// Generates SQL to seed Supabase from src/data/products.js. Usage: node scripts/build-seed-sql.mjs > seed.sql
import { productCategories } from '../src/data/products.js'

const q = (v) => (v === undefined || v === null ? 'null' : `'${String(v).replace(/'/g, "''")}'`)
const j = (v) => `${q(JSON.stringify(v ?? []))}::jsonb`
const known = new Set(['id','ref','brand','brandLabel','name','slug','price','showPrice','priceNote','currency','featuredHome','homeCategory','description','longDescription','specs','homeSpecs','features','images','inStock','stockBadge','hub','cpuTag','ramTag','warrantyMonths','category'])

const out = []
let ci = 0
for (const cat of Object.values(productCategories)) {
  out.push(`insert into public.categories (id,slug,title,short_title,badge,icon,description,hero_image,sort_order) values (${[q(cat.id),q(cat.slug),q(cat.title),q(cat.shortTitle),q(cat.badge),q(cat.icon),q(cat.description),q(cat.heroImage),ci++].join(',')}) on conflict (id) do update set slug=excluded.slug,title=excluded.title,short_title=excluded.short_title,badge=excluded.badge,icon=excluded.icon,description=excluded.description,hero_image=excluded.hero_image,sort_order=excluded.sort_order;`)
}
let pi = 0
for (const cat of Object.values(productCategories)) {
  for (const p of cat.products) {
    const extra = Object.fromEntries(Object.entries(p).filter(([k]) => !known.has(k)))
    const hasLong = !!p.longDescription
    out.push(`insert into public.products (id,slug,category_id,ref,brand,brand_label,name,short_description,long_description,price,show_price,price_note,currency,in_stock,stock_badge,hub,cpu_tag,ram_tag,warranty_months,featured_home,home_category,specs,home_specs,features,images,extra,sort_order) values (${[
      q(p.id),q(p.slug),q(cat.id),q((p.ref||'').replace(/^REF:\s*/i,'')),q(p.brand),q(p.brandLabel),q(p.name),
      q(hasLong ? p.description : p.description), q(p.longDescription),
      p.price ?? 'null', p.showPrice ?? true, q(p.priceNote), q(p.currency||'BIF'),
      p.inStock ?? true, q(p.stockBadge), q(p.hub), q(p.cpuTag), q(p.ramTag), p.warrantyMonths ?? 'null',
      p.featuredHome ?? false, q(p.homeCategory), j(p.specs), j(p.homeSpecs), j(p.features), j(p.images), j(extra), pi++
    ].join(',')}) on conflict (id) do nothing;`)
  }
}
console.log(out.join('\n'))
