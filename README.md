# Aradea — Portfolio & Admin

Portfolio full-stack berbasis TanStack Start dengan website publik dan dashboard
admin berbasis hostname dalam satu deployment.

## Stack

- TanStack Start dan TanStack Router untuk SSR, routing, server functions, dan
  server routes.
- TanStack Query dengan SSR dehydration/hydration.
- React 19, TypeScript strict, Vite 8, dan Tailwind CSS 4.
- Prisma 6 dengan PostgreSQL.
- Nitro sebagai server/deployment adapter.
- Cloudinary signed upload untuk gambar portfolio.

## Fitur

- Home/About dengan hero, CTA, intro, dan tech stack.
- Halaman Projects dan Career yang dirender melalui SSR.
- Public read-only API untuk projects dan career.
- Dashboard CRUD di `admin.aradea-atfal.my.id`.
- Session cookie custom dan validasi same-origin untuk mutasi.
- Signed Cloudinary upload untuk thumbnail project dan logo career.
- Dark mode tanpa flash saat hydration.
- Metadata SEO, Open Graph, sitemap, robots, loading state, dan error boundary.
- Route-based code splitting serta responsive Cloudinary images.

## Persyaratan

- Node.js 22.12 atau lebih baru.
- pnpm 10 atau lebih baru.

## Menjalankan Project

1. Install dependency:

   ```bash
   pnpm install
   ```

2. Salin dan isi environment variable:

   ```bash
   cp .env.example .env.local
   ```

3. Generate Prisma Client:

   ```bash
   pnpm prisma:generate
   ```

4. Jalankan development server:

   ```bash
   pnpm dev
   ```

Buka:

- Publik: [http://localhost:3000](http://localhost:3000)
- Admin: [http://admin.localhost:3000](http://admin.localhost:3000)

TanStack route tree digenerate otomatis saat development/build. Untuk
regenerasi manual:

```bash
pnpm generate-routes
```

## Script

```bash
pnpm dev
pnpm build
pnpm start
pnpm preview
pnpm generate-routes
pnpm lint
pnpm typecheck
pnpm format
pnpm format:check
pnpm optimize-images
pnpm prisma:generate
pnpm prisma:validate
pnpm prisma:migrate
pnpm prisma:migrate:deploy
```

## Struktur Utama

```text
src/
├── routes/                 # Page routes dan server/API routes
├── components/             # UI publik, admin, layout, dan primitives
├── lib/
│   ├── *.server.ts         # Database, auth, dan integration server-only
│   ├── *.functions.ts      # Type-safe TanStack server functions
│   └── queries.ts          # TanStack Query options dan cache keys
├── router.tsx              # Router dan SSR Query integration
├── server.ts               # Server entry, canonical redirect, security header
├── start.ts                # Global CSRF middleware
└── styles.css              # Tailwind dan design tokens
```

Route `/`, `/projects`, dan `/career` memilih surface berdasarkan hostname.
Domain publik menampilkan portfolio; `admin.*` menampilkan dashboard dengan URL
yang sama. Data admin tetap dilindungi pada server function dan API boundary.

## SEO dan Performance

- Semua page route menghasilkan full-document SSR.
- Metadata route dikelola melalui `head()` dan tersedia pada HTML awal.
- `robots.txt` dan `sitemap.xml` disajikan sebagai server routes.
- Project/career diprefetch pada loader dan dihydrate melalui TanStack Query
  tanpa duplicate client fetch.
- Route components di-code-split oleh TanStack Start.
- Noto Serif JP Latin di-self-host sebagai satu variable font.
- Hero lokal disajikan sebagai AVIF/WebP responsif; jalankan
  `pnpm optimize-images` setelah mengganti PNG sumber di
  `scripts/assets/aradea-hero.png`.
- Gambar Cloudinary menghasilkan `srcset`, format otomatis, dan quality
  transformation.
- SSR publik, public server functions, dan public API memakai cache Vercel CDN
  selama 60 detik dengan `stale-while-revalidate` 5 menit. Browser tetap
  melakukan revalidation; auth/admin selalu `private, no-store`.

## Database Production

`DATABASE_URL` dapat memakai Neon pooled connection dan
`DIRECT_DATABASE_URL` memakai direct connection. Konfigurasi lokal bisa
mengarah ke PostgreSQL production yang sama, sehingga operasi CRUD dari
development dapat mengubah data production.

Migration tidak dijalankan otomatis saat build. Jalankan deploy migration hanya
ketika ada perubahan schema yang siap diterapkan:

```bash
pnpm prisma:migrate:deploy
pnpm build
```

Jangan menjalankan seed, reset, migration, atau mutation test terhadap database
production. Gunakan database staging terpisah untuk pengujian CRUD.

## Deployment

Build Nitro menghasilkan server di `.output/server/index.mjs`:

```bash
pnpm build
pnpm start
```

Untuk Vercel, gunakan build command `pnpm build` dan pastikan environment
variable pada `.env.example` tersedia. `VITE_SITE_URL` harus berisi URL publik
canonical, sedangkan `ADMIN_HOSTNAME` berisi hostname admin.

Domain production:

```text
aradea-atfal.my.id
admin.aradea-atfal.my.id
```

Cloudinary upload preset wajib signed, mengizinkan folder dinamis
`portfolio/projects` dan `portfolio/career`, membatasi format ke
JPG/JPEG/PNG/WebP, dan ukuran maksimum 2 MB.
