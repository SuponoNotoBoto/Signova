# Signova — A New Way to Connect

Platform web responsif berbasis Next.js 16 dan Supabase untuk komunikasi dua arah, pencarian kamus visual, dan pembelajaran adaptif **Bahasa Isyarat Indonesia (BISINDO)** lintas wilayah.

---

## 1. Masalah & Kaitan SDGs

### Permasalahan
Komunikasi antara penutur Bahasa Isyarat Indonesia (BISINDO) dan masyarakat non-penutur isyarat dalam aktivitas harian maupun layanan publik (pendidikan, kesehatan, transportasi, dan loket pelayanan) masih sering terkendala oleh minimnya alat bantu terjemahan dua arah yang mudah diakses, keterbatasan kamus visual yang ramah pemula, serta variasi kosakata antarwilayah di Indonesia.

### Kaitan dengan Tujuan Pembangunan Berkelanjutan (SDGs)
- **SDG 10 — Berkurangnya Kesenjangan (*Reduced Inequalities*)**: Membantu menjembatani hambatan komunikasi bagi teman Tuli/penutur isyarat agar memperoleh akses interaksi dan pelayanan yang lebih setara, tanpa memaksakan satu dialek daerah sebagai standar tunggal.
- **SDG 4 — Pendidikan Berkualitas (*Quality Education*)**: Menyediakan kamus visual BISINDO yang terstruktur dan mudah ditelusuri oleh siapa saja untuk belajar kosakata bahasa isyarat secara mandiri dan inklusif.

---

## 2. Tujuan Proyek
1. Menyediakan ruang komunikasi dua arah (*Isyarat ke Teks*, *Suara ke Teks*, dan *Teks Manual*) baik pada **1 perangkat** maupun **2 perangkat secara real-time**.
2. Memudahkan pengguna menemukan arti dan referensi video/visual isyarat melalui **Kamus Visual BISINDO** yang terkelompok secara hierarkis.
3. Menerapkan struktur data **Stack, Queue, Linked List, Rekursif, Tree, Graph**, serta **koneksi basis data multi-user** secara nyata di dalam aplikasi web yang dapat diuji.

---

## 3. Solusi yang Dikembangkan
**Signova** menghadirkan solusi terpadu berbasis web:
- **Ruang Komunikasi (`Signova Communicate`)**: Pengenalan isyarat tangan melalui kamera (MediaPipe Hand Landmarker + model sekuensial di peramban), mode *Hands-Free* otomatis, *Sentence Builder* interaktif untuk menyunting urutan kata, serta **Room Chat Signova** real-time dengan kode ruang (`SNV-XXX`).
- **Kamus Visual (`Signova Lens`)**: Pencarian dan penjelajahan kosakata BISINDO berdasarkan kata kunci, kategori bertingkat, serta markah kosakata pribadi.
- **Manajemen Multi-Peran**: Dukungan akses **Pengguna Terdaftar**, **Tamu (Akses Cepat)**, **Validator**, dan **Admin**.

---

## 4. Penjelasan Struktur Data & Basis Data

Seluruh konsep struktur data berikut diimplementasikan dan digunakan langsung pada aplikasi di `web/src/`:

| Konsep | Implementasi & Lokasi | Fungsi dalam Aplikasi | Operasi Utama | Alasan Pemilihan |
| :--- | :--- | :--- | :--- | :--- |
| **Stack** | `HistoryStack<T>` ([`stack.ts`](web/src/structures/stack.ts)) | Menyimpan riwayat perubahan token kalimat untuk fitur **Undo** dan **Redo** di `CommunicateFeature`. | `push()`, `pop()`, `peek()`, `clear()`, `toArray()`, `size`, `isEmpty` (kapasitas default `40`). | Prinsip *LIFO* (*Last-In, First-Out*) bekerja dalam $O(1)$ untuk membatalkan atau mengulang langkah penyuntingan terbaru secara berurutan. |
| **Queue** | `ProcessingQueue<T>` ([`queue.ts`](web/src/structures/queue.ts)) | Mengantrekan pengiriman pesan ke ruang percakapan sebelum disimpan ke Supabase pada `CommunicateFeature`. | `enqueue()`, `dequeue()` (dengan *head-pointer* & kompaksi periodik $O(1)$ teramortisasi), `peek()`, `clear()`, `toArray()`. | Prinsip *FIFO* (*First-In, First-Out*) menjamin urutan pesan terkirim sesuai urutan waktu pengiriman pengguna. |
| **Linked List** | `SentenceTokenLinkedList` ([`linked-list.ts`](web/src/structures/linked-list.ts)) | Mengelola daftar token kata/glos isyarat yang dinamis, bisa berulang, disisipkan, dihapus, maupun digeser pada *Sentence Builder*. | `fromArray()`, `append()`, `insertAt()`, `removeById()`, `updateGloss()`, `move('left' \| 'right')`, `size`. | Struktur *Doubly Linked List* (`prev`/`next`) memudahkan penyisipan, penghapusan, dan penukaran posisi kata bersebelahan tanpa menggeser seluruh indeks array. |
| **Tree** | `buildCategoryTree()` ([`tree.ts`](web/src/structures/tree.ts)) | Menyusun data kategori kosakata datar dari database (`parent_id`) menjadi pohon hierarkis pada `signovaService.ts` dan `SignovaContext.tsx`. | `buildCategoryTree(rows)` — mengurutkan `order_index`, memetakan node dengan `Map`, lalu menautkan anak ke `parent.children`. | Paling sesuai untuk merepresentasikan taksonomi kategori kosakata BISINDO bertingkat (*parent-child*). |
| **Rekursif** | Fungsi traversal ([`recursive-traversal.ts`](web/src/algorithms/recursive-traversal.ts)) | Menelusuri pohon kategori bertingkat untuk filter sub-kategori di `LensFeature` dan daftar kategori di `AdminFeature`. | `collectSubtreeCategoryIds()`, `findCategoryNodeById()`, `flattenCategoryTree()`, `findCategoryPath()`. | Kedalaman cabang kategori bersifat dinamis sehingga penelusuran sub-pohon paling ringkas dan alami diselesaikan dengan rekursi. |
| **Graph** | `ContextRecognitionGraph` ([`graph.ts`](web/src/structures/graph.ts)) & [`context-ranking.ts`](web/src/algorithms/context-ranking.ts) | Memeringkatkan kandidat hasil deteksi isyarat berdasarkan bobot konteks percakapan dan bobot transisi antar-kata (`fromGloss -> toGloss`). | `addContextAffinity()`, `addTokenTransition()`, `getContextBoost()`, `getTransitionBoost()`, `rankCandidates()`. | Relasi antara konteks dan urutan kata bersifat jejaring *many-to-many* berarah & berbobot (*weighted directed graph*). |
| **Database Multi-User** | Supabase PostgreSQL + Auth + Realtime ([`migrations/`](supabase/migrations/20261127000100_initial_signova_schema.sql)) | Autentikasi banyak pengguna (Akun, Tamu via `guest_sessions`, Validator, Admin), markah kosakata, serta ruang percakapan 2 perangkat *real-time* (`conversation_rooms`, `room_participants`, `conversation_messages`) dengan *Row Level Security (RLS)*. | Query CRUD relasional, RPC `join_room_by_code`, serta *Realtime subscription* `postgres_changes`. | Mendukung sinkronisasi antar-pengguna secara langsung, aman, dan persisten lintas perangkat. |

Dokumentasi teknis lebih rinci tersedia di folder [`docs/`](docs/data-structures.md).

---

## 5. Struktur Direktori

- `web/` : Aplikasi web produksi (Next.js 16, TypeScript, Tailwind CSS v4, `@supabase/ssr`, GSAP, Lenis, Motion).
- `supabase/` : Migrasi skema PostgreSQL, kebijakan RLS, Realtime, Storage, dan `seed.sql`.
- `ai/` : Kerangka pipeline Python (MediaPipe, GRU TensorFlow/Keras, evaluasi *signer-independent*, pemeriksaan kualitas video).
- `docs/` : Dokumentasi arsitektur, desain struktur data (`docs/data-structures.md`), desain basis data, dan pengujian.

---

## 6. Cara Menjalankan Aplikasi Secara Lokal

### Persiapan Awal
```powershell
cd web
copy .env.example .env.local
```
Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` pada `web/.env.local` sesuai proyek Supabase Anda, lalu jalankan:
```powershell
npm install
npm run dev
```
Aplikasi dapat diakses melalui `http://localhost:3000`.

> Catatan: Folder `.venv` diabaikan oleh `.gitignore` karena hanya digunakan untuk modul Python `ai/` dan tidak memengaruhi aplikasi web di `web/`.

### Setelah `git pull` (Sinkronisasi Tim)
Jika sudah menarik pembaruan terbaru dari `origin/main` tetapi tampilan masih versi lama (terutama bila sebelumnya menjalankan `npm run start`), jalankan langkah berikut:
```powershell
# 1. Pastikan berada di branch main & sinkron dengan origin/main
git checkout main
git pull origin main

# 2. Masuk ke folder web dan pasang dependensi terbaru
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
- Lakukan *hard refresh* di peramban (`Ctrl + Shift + R`) agar ikon tab dan aset terbaru dimuat ulang.

---

## 7. Pengujian & Verifikasi

```powershell
cd web
npm run test
npm run typecheck
npm run lint
npm run build
```

---

## 8. Tim Pengembang
1. Imelda Anastasya Putri
2. Rafi Ahmad Fauzan
3. Marsha Anggun Candraningtyas
4. Rendy Aditya Pratama
