# Arsitektur Sistem Signova v1.2

Signova memisahkan lapisan antarmuka web (`web/`), basis data serta keamanan akses (`supabase/`), referensi desain Figma Make (`design/`, dijaga satu arah dan tidak dimodifikasi), serta pipeline pemrosesan AI (`ai/`).

## Diagram Arsitektur Sistem

```mermaid
flowchart LR
  User["Pengguna (WebRTC Kamera / Teks / Suara)"] --> WebApp["Next.js 16 App Router (web/)"]
  WebApp --> Structures["Struktur Data & Algoritma (src/structures, src/algorithms)"]
  WebApp --> BrowserAI["Runtime AI Peramban (MediaPipe + GRU TypeScript)"]
  WebApp --> SupabaseAuth["Supabase Auth & Proxy Middleware"]
  WebApp --> SupabaseDB["PostgreSQL 17 + RLS (ekwzriykgtsgmqqlzxhc)"]
  WebApp --> SupabaseRT["Supabase Realtime (Ruang 2 Perangkat)"]
  WebApp --> Storage["Supabase Storage (reference-videos, contribution-videos)"]
  WebApp --> EdgeFn["Edge Function (contribution-quality-audit)"]
  AIPipeline["Pipeline Python (ai/scripts)"] --> BrowserAI
  AIPipeline --> Storage
```

## Komponen Utama

1. **Aplikasi Web (`web/` - Next.js 16.4.6 App Router, React 19.3, TypeScript, Tailwind CSS v4)**
   - **Halaman Publik**: `/`, `/tentang`, `/bantuan`, `/privasi`, `/ketentuan`, `/keterbatasan-ai`.
   - **Otentikasi & Sesi**: `/masuk`, `/daftar`, `/lupa-kata-sandi`, `/auth/confirm`, `/auth/signout`. Akses Tamu lokal berjalan tanpa error HTTP apabila *Anonymous Sign-Ins* belum diaktifkan di Supabase Dashboard.
   - **Ruang Kerja Inti**: `/ringkasan`, `/communicate`, `/coach`, `/lens`, `/lens/[id]`, `/community`, `/validator`, `/admin`, `/pengaturan`.
   - **Media Bersama & Hook AI**:
     - `CameraWorkspace`: WebRTC warna alami dengan pembersihan *stream* otomatis saat komponen ditutup, plus pelacakan landmark langsung `@mediapipe/tasks-vision` dan overlay kanvas opsional.
     - `VerifiedReferencePlayer`: pemutar video referensi terverifikasi.
     - `useBrowserSignInference`: memuat metadata, bobot model GRU terlatih, serta referensi DTW Coach secara asinkron.

2. **Backend & Keamanan (`supabase/`)**
   - PostgreSQL 17 pada proyek `ekwzriykgtsgmqqlzxhc` dengan Row Level Security (RLS) aktif pada seluruh tabel `public`.
   - Fungsi otorisasi terisolasi `private.has_role(...)` dan `private.is_room_participant(...)` dengan `SET search_path = ''`.
   - Supabase Realtime aktif pada `conversation_messages`, `room_participants`, dan `conversation_rooms`.
   - Edge Function `contribution-quality-audit` (`verify_jwt: true`) menganalisis kelayakan teknis awal video kontribusi dengan tetap mewajibkan tinjauan validator manusia.

3. **Pipeline AI (`ai/` & `web/src/ai/`)**
   - 11 skrip Python di `ai/scripts/` mengotomasi pengumpulan video kamera nyata, harmonisasi label lintas sumber tanpa menghapus metadata wilayah, audit kelengkapan izin/lisensi, pemeriksaan teknis video, ekstraksi 126 fitur dua tangan kanonik (`Left` `[0..62]`, `Right` `[63..125]`), praproses *signer-independent*, pelatihan GRU (64 -> 32 -> Dense 64 -> Dropout 0.3 -> Softmax), evaluasi Macro F1/FAR/FRR/DTW/MRR, dan ekspor ke `web/public/models/signova-gru/`.
   - Saat bobot terlatih belum diterbitkan di `web/public/models/signova-gru/`, aplikasi menampilkan status jujur `Model AI Belum Tersedia` dan menyediakan `Mode Demonstrasi` terlabeli untuk pengujian antarmuka.
