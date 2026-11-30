# Signova - A New Way to Connect

Platform web responsif untuk komunikasi, penemuan kosakata visual, pembelajaran adaptif, dan dokumentasi komunitas Bahasa Isyarat Indonesia (BISINDO) lintas wilayah.

## Struktur Direktori

- `web/` : Aplikasi produksi Next.js 16 (App Router, TypeScript, Tailwind CSS v4, `@supabase/ssr`).
- `supabase/` : Migrasi skema PostgreSQL, kebijakan RLS, Realtime, Storage, dan `seed.sql`.
- `ai/` : Kerangka pipeline Python (MediaPipe, GRU TensorFlow/Keras, evaluasi signer-independent, pemeriksaan kualitas video).
- `design/` : Referensi asli ekspor Figma Make dan kontrak visual (`design.md`).
- `docs/` : Dokumentasi arsitektur, desain basis data, dan analisis kompleksitas struktur data.

## Menjalankan Aplikasi Web Secara Lokal

```powershell
cd "d:\Project VS code\Signova\web"
copy .env.example .env.local
npm install
npm run dev
```

## Pengujian & Verifikasi

```powershell
cd "d:\Project VS code\Signova\web"
npm run test
npm run typecheck
npm run lint
npm run build
```
