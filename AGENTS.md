# AGENTS.md

Panduan ini berlaku untuk seluruh repository. Gunakan sebagai konteks utama
saat mengubah kode, dokumentasi, konfigurasi, atau schema database.

## Ringkasan Project

Project ini adalah portfolio personal berbasis Next.js 15 App Router dengan dua
permukaan dalam satu deployment:

- Website publik di hostname utama.
- Dashboard admin di hostname/subdomain admin.

Stack utama:

- Node.js 20+, pnpm 10 (`pnpm@10.13.1`).
- Next.js 15.5, React 19, dan TypeScript strict.
- Tailwind CSS 4 melalui `src/app/globals.css`.
- Prisma 6 dengan PostgreSQL.
- Cloudinary untuk upload gambar bertanda tangan.
- Session admin custom berbasis cookie HMAC.

Gunakan `pnpm`; jangan membuat lockfile npm atau yarn.

## Peta Repository

- `src/app/(public)`: halaman publik, loading state, dan error boundary.
- `src/app/admin`: halaman login dan dashboard admin internal.
- `src/app/api`: public API, auth API, dan admin API.
- `src/components/sections`: section dan card untuk halaman publik.
- `src/components/layout`: navbar, footer, theme, dan dialog global.
- `src/components/admin`: UI CRUD admin. Implementasi fitur berada di folder
  `project/`, `career/`, dan `shared/`; file manager di root dapat menjadi
  re-export untuk kompatibilitas import.
- `src/components/ui`: primitive UI yang dapat dipakai lintas halaman.
- `src/lib`: akses data, auth, request guard, Cloudinary, dan utilitas server.
- `src/lib/validation`: validasi boundary API dan tipe input hasil validasi.
- `src/types`: bentuk data publik yang telah diserialisasi.
- `prisma/schema.prisma`: sumber kebenaran schema database.
- `prisma/migrations`: riwayat migration PostgreSQL; jangan ubah migration lama
  yang sudah pernah diterapkan.
- `public`: aset statis dan file verifikasi domain.

Import internal memakai alias `@/*` yang mengarah ke `src/*`.

## Menjalankan Project

```bash
pnpm install
cp .env.example .env
pnpm prisma:generate
pnpm dev
```

Endpoint development:

- Publik: `http://localhost:3000`
- Admin: `http://admin.localhost:3000`

Jangan menyalin atau menampilkan isi `.env`. Jika menambah environment variable,
tambahkan nama dan placeholder aman ke `.env.example`, lalu dokumentasikan
perannya di README bila dibutuhkan untuk setup.

## Perintah Verifikasi

Jalankan pemeriksaan yang relevan dengan perubahan:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm prisma:validate
pnpm build
```

Baseline akhir untuk perubahan kode adalah `format:check`, `lint`, dan
`typecheck`. Jalankan `build` untuk perubahan routing, server/client boundary,
middleware, metadata, konfigurasi Next.js, environment handling, atau sebelum
handoff perubahan besar. Jalankan `prisma:validate` dan `prisma:generate` setelah
perubahan schema.

Belum ada test runner atau script test di repository ini. Jangan menyatakan
bahwa test otomatis sudah dijalankan. Untuk perubahan UI atau alur CRUD, catat
manual check yang dilakukan pada hostname publik dan/atau admin.

## Konvensi Implementasi

### Next.js dan React

- Utamakan Server Component. Tambahkan `"use client"` hanya untuk state, event,
  browser API, atau hook client.
- Lakukan query database di server melalui fungsi dalam `src/lib`, bukan
  langsung dari Client Component.
- Pertahankan pola App Router Next.js 15; `params` pada dynamic route handler
  berbentuk Promise dan perlu di-`await`.
- Halaman yang menampilkan data database saat ini bersifat dinamis. Jangan
  mengubah strategi cache tanpa mempertimbangkan data admin yang baru berubah.
- Metadata halaman diletakkan dekat route terkait dan memakai `siteUrl` untuk
  URL canonical/global.

### TypeScript dan Data

- Pertahankan mode strict dan hindari `any`. Terima payload eksternal sebagai
  `unknown`, validasi, lalu persempit tipenya.
- Letakkan validasi request di `src/lib/validation`; jangan hanya mengandalkan
  validasi form browser.
- Pisahkan bentuk Prisma dari DTO publik/admin. Gunakan mapper seperti
  `toPublicProject`, `toAdminProject`, `toPublicExperience`, dan
  `toAdminExperience`.
- Serialisasikan `Date` menjadi string ISO sebelum data melewati boundary ke
  client/API.
- Field `Project.techStack` tersimpan sebagai JSON string di database dan
  diekspos sebagai `string[]`. Pertahankan dukungan pembacaan nilai legacy
  comma-separated di `parseTechStack`.
- Normalisasi string, URL opsional, ID numerik, dan batas panjang di layer
  validasi sebelum menulis ke database.

### API, Auth, dan Security

- Semua route `/api/admin/*` harus memanggil `guardAdminApi` di awal handler.
  Proteksi middleware tetap dipertahankan sebagai lapisan tambahan, bukan
  pengganti guard di route.
- Mutasi admin wajib memvalidasi same-origin melalui guard yang ada.
- Gunakan `privateJson` untuk respons auth/admin agar `Cache-Control` tetap
  `private, no-store`.
- Jangan melemahkan atribut cookie session (`httpOnly`, `sameSite`, `secure` di
  production), pemeriksaan expiry, HMAC, atau perbandingan constant-time.
- Jangan mengirim `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, Cloudinary API
  secret, atau connection string ke client maupun log.
- Upload Cloudinary harus tetap signed, dibatasi pada target
  `portfolio/projects` atau `portfolio/career`, dan tervalidasi tipe/ukurannya.
- Tangani Prisma `P2025` sebagai not found pada operasi resource by ID dan
  gunakan status HTTP yang konsisten.

### UI dan Styling

- Gunakan utility Tailwind dan token tema yang sudah ada:
  `background`, `foreground`, `surface`, `muted`, `border`, `primary`, dan
  variannya. Hindari hard-coded warna baru jika token yang tepat tersedia.
- Pertahankan dark mode dan perilaku `prefers-reduced-motion`.
- Public copy saat ini dominan berbahasa Inggris; admin copy dominan berbahasa
  Indonesia. Ikuti bahasa permukaan yang sedang diubah.
- Gunakan elemen semantik, label form, focus-visible state, `aria-*` yang
  relevan, alt text bermakna, serta feedback loading/error yang dapat diakses.
- Gunakan `next/image` untuk gambar konten. Jika menambah remote image host,
  perbarui `next.config.ts` secara spesifik.
- Pakai Lucide untuk ikon antarmuka dan tandai ikon dekoratif dengan
  `aria-hidden`.
- Biarkan Prettier dan plugin Tailwind mengatur format serta urutan class.

## Database dan Operasi Berisiko

Konfigurasi development dapat mengarah ke database Neon production yang sama
dengan deployment. Karena itu:

- Jangan menjalankan seed, script mutasi, CRUD manual, `prisma:migrate`,
  `prisma:migrate:deploy`, reset database, atau query tulis tanpa instruksi
  eksplisit dan verifikasi target database.
- Perintah read-only pun harus menghindari mencetak connection string atau data
  sensitif.
- Untuk perubahan schema, ubah `schema.prisma`, validasi/generate client, dan
  sertakan migration baru yang sesuai. Jangan menulis ulang migration yang
  sudah diterapkan.
- Migration tidak berjalan otomatis saat build. Deployment migration merupakan
  tindakan terpisah dan harus dilakukan hanya setelah target serta dampaknya
  dikonfirmasi.
- Jangan melakukan baseline ulang atau menjalankan migration awal ke database
  yang tabelnya sudah ada tanpa prosedur eksplisit.

## Alur Kerja Perubahan

1. Baca file terkait beserta boundary di sekitarnya (route, validator, mapper,
   komponen, dan schema bila relevan).
2. Buat perubahan sekecil mungkin dan pertahankan API/struktur yang masih
   dipakai.
3. Jangan mengubah atau menghapus pekerjaan lokal lain yang tidak terkait.
4. Perbarui type, validator, mapper, UI, dan dokumentasi secara bersamaan bila
   bentuk data berubah.
5. Jalankan formatter/pemeriksaan yang relevan dan laporkan kegagalan yang sudah
   ada secara terpisah dari regresi baru.

Perubahan dianggap selesai ketika perilaku yang diminta tercakup pada semua
boundary terkait, tidak memperlemah keamanan admin, tidak melakukan mutasi
production yang tidak diotorisasi, dan hasil verifikasi dilaporkan dengan
jujur.
