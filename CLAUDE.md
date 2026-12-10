# EPI Electronics website

Public catalogue and staff admin for EPI Electronics (Bujumbura). The site and admin UI are in French.

## Stack and hosting
- Vue 3, vue-router, Vite 7. Node 20 (`.nvmrc`). Tailwind comes from the CDN, configured in `index.html`.
- Supabase project `epi-electronics`, ref `ofjeckpfxmeyibcrvhlr` (eu-central-1, free plan: it pauses when inactive).
- Live at https://epielectronics.store (also epi-electronics.onrender.com). GitHub: Mnsabiye/Epi-Electronics.
  Render appears to auto-deploy `main` (inferred, not confirmed in the Render dashboard).
  `.github/workflows/deploy.yml` also publishes `main` to `gh-pages`.

## Commands
`npm install`, `npm run dev`, `npm run build`.
`node_modules` was installed on macOS.

## Code map
- `src/data/store.js`: loads categories, products and settings from Supabase with plain `fetch`; `waLink()`.
- `src/data/products.js`: reactive `categories` / `products`, price formatting, quote batch.
  The hardcoded `productCategories` is only the offline fallback, shown with prices hidden ("Sur devis").
  Prices are edited in `/admin`, not here.
- `src/lib/config.js`: Supabase URL and publishable key (public by design). Never add a service_role/secret key.
- `src/lib/admin.js`, `src/pages/admin/`: staff area at `/admin` (supabase-js, loaded only there).
- `scripts/build-seed-sql.mjs`: generated the initial seed. The database is already seeded.

## Database
- Tables: `categories`, `products`, `staff_profiles`, `site_settings` (`contact`, `announcement`, `quote_lines`),
  `price_history` (filled by trigger). Public storage bucket `product-images` (5 MB; JPEG, PNG, WebP).
- Row Level Security: the public reads; only users listed in `staff_profiles` (`is_staff()`) write.
- Migrations applied: `init_catalogue`, `admin_settings_and_price_history`. They live in Supabase, not in this repo.

## Status on 2026-12-10
The admin and the live-price changes are written, uncommitted and not deployed. The code compiled in a copy of the project.

Not yet verified:
- [ ] Security rules, per role (anonymous, signed-in non-staff, staff). A test inside a rolled-back
      transaction was attempted, but Supabase's confirmation prompt went unanswered, so it never ran.
- [ ] Public pages and `/admin` in a browser, including photo upload and price edit.

## Dashboard setup (done by the owner)
1. Authentication: turn off new user sign-ups.
2. Authentication > Users: add each employee.
3. SQL Editor, per employee:
   ```sql
   insert into public.staff_profiles (user_id, full_name)
   select id, 'Employee name' from auth.users where email = 'employee@example.com';
   ```

## To confirm with the company before launch
- The 25 prices came from the old website code.
- Product pages label prices "TTC" while many price notes say "HTVA".
- `QuoteRequest.vue` pre-fills a sample client (name, company, NIF, email, phone). These should be blank.
- Some product photos do not match their product.

## Rules
- Push or deploy only when asked: a push to `main` can change the live site.
- Leave `COMPANY_PROFILE.md` out of commits unless the owner asks for it.
