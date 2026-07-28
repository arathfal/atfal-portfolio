# AGENTS.md

Panduan ini berlaku untuk seluruh repository. Gunakan sebagai konteks utama
saat mengubah kode, dokumentasi, konfigurasi, atau schema database.

## Ringkasan Project

Project ini adalah portfolio full-stack berbasis TanStack Start dengan dua
surface dalam satu deployment:

- Website publik pada hostname utama.
- Dashboard admin pada hostname/subdomain admin.

Stack utama:

- Node.js 22.12+, pnpm 10.
- TanStack Start, TanStack Router, dan TanStack Query.
- React 19, TypeScript strict, Vite 8, dan Tailwind CSS 4.
- Nitro untuk server build dan deployment adapter.
- Prisma 6 dengan PostgreSQL.
- Cloudinary untuk signed image upload.
- Session admin custom berbasis cookie HMAC.

Gunakan `pnpm`; jangan membuat lockfile npm atau yarn.

## Arsitektur Routing

Route `/`, `/projects`, dan `/career` dipakai oleh kedua hostname. Root
`beforeLoad` memanggil `getSurfaceContext` untuk menentukan surface:

- Hostname publik merender layout dan konten portfolio.
- `admin.localhost` atau `ADMIN_HOSTNAME` merender dashboard admin.

Jangan membuat rewrite URL internal berdasarkan hostname. Pendekatan conditional
surface ini menjaga lokasi browser, router state, dan hasil hydration tetap
konsisten.

Route UI admin bukan security boundary. Setiap server function dan server route
admin wajib memverifikasi hostname, session, dan origin mutasi secara mandiri.

## Peta Repository

- `src/routes`: file-based page routes dan server/API routes.
- `src/routes/__root.tsx`: document shell, global metadata, theme bootstrap,
  pending/error/not-found boundary.
- `src/router.tsx`: QueryClient per request dan SSR Query integration.
- `src/server.ts`: server entry, canonical redirect, cache, dan security header.
- `src/start.ts`: global CSRF middleware untuk server functions.
- `src/components/sections`: konten halaman publik.
- `src/components/layout`: layout publik/admin, navigation, footer, dan theme.
- `src/components/admin`: UI CRUD admin dan shared client helpers.
- `src/components/ui`: reusable primitives, responsive image, dan route states.
- `src/lib/*.server.ts`: modul server-only seperti Prisma, auth, data access,
  serta Cloudinary.
- `src/lib/*.functions.ts`: server function yang aman diimport oleh route/client.
- `src/lib/queries.ts`: query options, query keys, dan stale-time.
- `src/lib/validation`: runtime validation untuk payload eksternal.
- `src/routeTree.gen.ts`: hasil generator TanStack Router; jangan edit manual.
- `prisma/schema.prisma`: sumber kebenaran schema database.
- `prisma/migrations`: migration PostgreSQL yang sudah diterapkan.
- `public`: static assets dan file verifikasi domain.

Import internal memakai alias `@/*` ke `src/*`.

## Setup dan Perintah

```bash
pnpm install
cp .env.example .env.local
pnpm prisma:generate
pnpm dev
```

Endpoint development:

- Publik: `http://localhost:3000`
- Admin: `http://admin.localhost:3000`

Perintah verifikasi:

```bash
pnpm generate-routes
pnpm format:check
pnpm lint
pnpm typecheck
pnpm prisma:validate
pnpm build
```

Jalankan `generate-routes` setelah menambah, menghapus, atau memindah route.
Baseline akhir perubahan kode adalah format, lint, typecheck, dan build.

Belum ada automated test runner. Jangan menyatakan test otomatis sudah
dijalankan. Untuk perubahan route/UI/API, laporkan manual smoke test yang
dilakukan.

## Konvensi TanStack

### Routes dan Rendering

- Gunakan file-based route di `src/routes` dan pertahankan route component tetap
  kecil agar automatic code splitting efektif.
- Gunakan `beforeLoad` untuk route context/UX guard dan `loader` untuk prefetch
  data. Authorization tetap dilakukan ulang pada server boundary.
- Gunakan `pendingComponent`, `errorComponent`, dan `notFoundComponent` yang
  aksesibel untuk state route.
- Metadata SEO berada di `head()` route. Pertahankan title, description,
  canonical, Open Graph, Twitter, robots, sitemap, dan theme color.
- Initial HTML harus berisi konten dan metadata tanpa menunggu JavaScript.
- Jangan mengakses module `.server.ts` dari component. Bungkus melalui
  `createServerFn` dalam file `.functions.ts`.

### TanStack Query

- Buat query options terpusat di `src/lib/queries.ts`.
- Prefetch critical data dengan `queryClient.ensureQueryData` pada loader dan
  baca dengan `useSuspenseQuery` agar SSR hydration tidak double-fetch.
- Query key admin harus terpisah dari public data.
- Setelah mutasi admin, update/invalidate cache admin dan public terkait.
- QueryClient harus dibuat baru per request SSR; jangan jadikan singleton.
- Jangan memakai Query untuk local-only UI state.

### Server Functions dan API

- Server functions internal aplikasi memakai `createServerFn`.
- Endpoint publik/eksternal memakai server routes dengan `server.handlers`.
- Payload eksternal diterima sebagai `unknown`, divalidasi, lalu dipersempit.
- Semua route `/api/admin/*` harus memanggil `guardAdminApi`.
- Mutasi admin wajib same-origin. CSRF middleware global untuk server functions
  tidak menggantikan origin guard pada public server routes.
- Gunakan `privateJson` untuk auth/admin agar response tetap
  `private, no-store`.
- Tangani Prisma `P2025` sebagai HTTP 404.

### TypeScript dan Data

- Pertahankan strict mode dan hindari `any`.
- Pisahkan model Prisma dari DTO publik/admin.
- Serialisasikan `Date` menjadi ISO string sebelum melewati network boundary.
- `Project.techStack` tersimpan sebagai JSON string dan diekspos sebagai
  `string[]`; pertahankan pembacaan legacy comma-separated.
- Normalisasi string, URL opsional, ID, tanggal, dan batas panjang sebelum
  database write.
- Gunakan suffix `.server.ts` dan import protection untuk secret/database code.
- Environment client hanya boleh memakai prefix `VITE_`. Jangan mengekspos
  secret dengan prefix tersebut.

## Auth dan Security

- Pertahankan cookie session `httpOnly`, `sameSite=strict`, `secure` pada
  production, expiry delapan jam, HMAC SHA-256, dan constant-time comparison.
- Jangan mengirim atau mencatat admin password/session secret, Cloudinary
  secret, maupun connection string.
- Login/admin API hanya tersedia pada admin hostname atau localhost yang valid.
- Cloudinary upload harus signed, maksimal 2 MB, serta terbatas ke JPG, PNG,
  WebP dan folder `portfolio/projects` atau `portfolio/career`.
- Pertahankan security headers dan canonical Vercel redirect di `src/server.ts`.
- Admin/auth responses tidak boleh masuk shared/public cache.

## UI dan Performance

- Gunakan token tema di `src/styles.css`; hindari warna hard-coded baru jika
  token yang tepat tersedia.
- Pertahankan dark mode tanpa hydration flash dan dukungan
  `prefers-reduced-motion`.
- Public copy dominan Inggris; admin copy dominan Indonesia.
- Gunakan semantic HTML, label form, visible focus, alt text, dan ARIA yang
  relevan.
- Gunakan `ResponsiveImage` untuk gambar konten. Cloudinary image harus memiliki
  responsive `srcset`; gambar prioritas hanya untuk konten above-the-fold.
- Font display memakai satu self-hosted Noto Serif JP variable subset Latin.
  Jangan mengimport `wght.css` penuh karena membawa seluruh subset Jepang.
- Gunakan TanStack `Link` untuk navigasi internal.
- Biarkan Prettier dan plugin Tailwind mengatur format/urutan class.
- Periksa output build agar admin code tidak membengkakkan initial public route.
- Pertahankan public cache policy di `src/lib/cache.ts`: browser tidak menyimpan
  respons stale, sedangkan CDN dapat menyimpan 60 detik dan melakukan
  stale-while-revalidate selama 5 menit. Jangan terapkan shared cache pada
  hostname admin, auth, atau data yang bergantung pada session.

## Database dan Operasi Berisiko

Environment lokal dapat mengarah ke database Neon production. Karena itu:

- Jangan menjalankan seed, mutation test, CRUD manual, `prisma:migrate`,
  `prisma:migrate:deploy`, reset, atau query tulis tanpa instruksi eksplisit dan
  verifikasi target database.
- Read-only smoke test tidak boleh mencetak connection string atau data sensitif.
- Gunakan database staging terpisah sebelum menguji mutasi admin.
- Untuk perubahan schema, sertakan migration baru; jangan mengubah migration
  yang sudah diterapkan.
- Migration tidak berjalan otomatis saat build.

## Alur Kerja

1. Baca route, query, server function, validator, mapper, dan component terkait.
2. Buat perubahan sekecil mungkin dan jangan mengubah pekerjaan lokal lain.
3. Saat bentuk data berubah, perbarui type, validator, mapper, query cache, UI,
   API, dan dokumentasi bersama-sama.
4. Generate route tree dan jalankan pemeriksaan yang relevan.
5. Laporkan hasil verifikasi serta batasan manual test secara jujur.

Perubahan selesai ketika SSR/SEO tetap benar, public/admin hostname berperilaku
sesuai, security boundary tidak melemah, tidak ada mutation production tanpa
otorisasi, dan format/lint/typecheck/build lolos.
