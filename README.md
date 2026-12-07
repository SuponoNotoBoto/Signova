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
cd web
copy .env.example .env.local
npm install
npm run dev
```

> Catatan: Folder `.venv` diabaikan oleh `.gitignore` karena hanya digunakan untuk modul Python `ai/` dan tidak memengaruhi aplikasi web di `web/`.

## Setelah `git pull` (Sinkronisasi Tim)

Jika sudah menarik pembaruan terbaru dari `origin/main` tetapi tampilan masih versi lama (terutama bila sebelumnya menjalankan `npm run start`), jalankan langkah berikut:

```powershell
# 1. Pastikan berada di branch main & sinkron dengan origin/main
git checkout main
git pull origin main

# 2. Masuk ke folder web, pasang dependensi baru, dan bersihkan cache .next
cd web
npm install
```

- **Mode pengembangan (`dev`)** — bersihkan cache `.next` dan jalankan dev server:
  ```powershell
  npm run fresh
  ```
- **Mode produksi (`start`)** — wajib build ulang setelah pull sebelum menjalankan `start`:
  ```powershell
  if (Test-Path .next) { Remove-Item -Recurse -Force .next }
  npm run build
  npm run start
  ```
- Lakukan *hard refresh* di peramban (`Ctrl + Shift + R`) agar ikon tab dan aset gambar terbaru ikut dimuat ulang.

## Pengujian & Verifikasi

```powershell
cd web
npm run test
npm run typecheck
npm run lint
npm run build
```
