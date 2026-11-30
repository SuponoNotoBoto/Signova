# Strategi & Laporan Pengujian Signova

Seluruh lapisan Signova diuji menggunakan kombinasi pengujian unit TypeScript (Vitest), pengujian unit Python (`unittest`), verifikasi tipe statis TypeScript, linter ESLint, production build Next.js, dan verifikasi alur antarmuka peramban penuh (Playwright Chromium, mode headless tanpa rekaman video).

## Cakupan Pengujian Otomatis

1. **Struktur Data & Algoritma (`web/tests/structures-and-algorithms.test.ts`)**:
   - Menguji `HistoryStack`, `ProcessingQueue`, `SentenceTokenLinkedList`, `buildCategoryTree`, traversal/pencarian rekursif, `ContextRecognitionGraph` & soft reranking, Sakoe-Chiba `computeDTWDistance` & `evaluateMotionSimilarity`, `cosineSimilarity` / `rankByCosineSimilarity`, serta `calculateNextReview` (termasuk perlindungan jadwal ketika pelacakan kamera rendah).
2. **Runtime AI Peramban (`web/tests/ai-pipeline.test.ts`)**:
   - Menguji penugasan kanonik tangan kiri/kanan `packCanonicalTwoHandFrame`, normalisasi relatif pergelangan tangan `normalizeHandLandmarks`, interpolasi celah pelacakan `interpolateMissingLandmarkFrames`, resampling `30` frame, pelaporan jujur model belum tersedia (`resolveModelAvailability`), dan distribusi probabilitas `GruSequentialClassifier.predictTopK`.
3. **Pipeline AI Python (`ai/tests/test_pipeline.py`)**:
   - Menguji harmonisasi label vocabulary & variant, audit kelengkapan izin/keseimbangan dataset, registrasi metadata pengumpulan sampel & manifest, metrik pemeriksaan teknis video tanpa penolakan variasi bahasa otomatis, pembungkusan kanonik + normalisasi pergelangan tangan, pemisahan *signer-independent* disjoint, serta metrik evaluasi Macro F1 / FAR / FRR / per-region & DTW / Recall@3 / MRR.
4. **End-to-End Browser Playwright (`web/tests/e2e/signova.spec.ts`)**:
   - Menjalankan skenario terpadu desktop (`1440x900`) dan mobile (`390x844`) pada server produksi `next start` untuk memeriksa status HTTP `200`, nihil luapan horizontal (`scrollWidth <= innerWidth`), nihil error konsol, akses tamu, Context selector, Mode Demonstrasi, Sentence Builder (tambah, geser, Undo, Redo, konfirmasi), seluruh `5 Mode Dua Arah`, Ruang Percakapan 1 Perangkat, pencarian & detail `/lens`, `/coach`, penjagaan RBAC `/validator` serta `/admin`, dan toggle `/pengaturan`.

## Catatan Pengujian yang Belum Dapat Dijalankan Penuh di Lingkungan Tanpa Hardware Kamera / Model

- Uji FPS kamera fisik (`ai/scripts/test_camera.py`) dan inferensi webcam nyata membutuhkan perangkat kamera aktif serta bobot terlatih pada `web/public/models/signova-gru/`.
- Sinkronisasi ruang percakapan 2 perangkat *Realtime* bagi akun tamu memerlukan aktivasi *Anonymous Sign-Ins* pada pengaturan Auth di Dashboard Supabase.
