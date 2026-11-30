# Rencana & Catatan Implementasi Teknis Signova

Dokumen ini mencatat realisasi arsitektur Signova v1.2 dari spesifikasi `prd.md` dan `design.md` serta sinkronisasi satu arah dari prototipe `design/src`.

## Prinsip Rekayasa

1. **Sinkronisasi Satu Arah (`design/src` -> `web/`)**: Seluruh berkas pada `design/` dijaga utuh tanpa perubahan sebagai rujukan visual. Kode produksi dibangun di `web/` dengan komponen server/klien Next.js 16 App Router.
2. **Kendali Penuh Pengguna (*Confirmation Gate*)**: Hasil pengenalan AI atau penyusunan kalimat tidak pernah otomatis dikirimkan ke lawan bicara atau dibacakan melalui Web Speech API tanpa konfirmasi eksplisit penutur.
3. **Kejujuran Status Sistem**: Apabila izin kamera ditolak, perangkat tidak memiliki webcam, atau bobot model terlatih belum tersedia di `web/public/models/signova-gru/`, aplikasi menampilkan status tersebut apa adanya sambil menyediakan input manual dan `Mode Demonstrasi` terlabeli.
4. **Privasi Media Secara Bawaan**: `CameraWorkspace` memproses umpan kamera secara lokal di peramban dan menghentikan seluruh `MediaStreamTrack` ketika kamera dinonaktifkan atau halaman ditutup. Penyimpanan riwayat percakapan 2 perangkat bersifat opt-in melalui persetujuan ruang.

## Realisasi per Lapisan

- **Frontend (`web/src/features/*`, `web/src/components/*`)**: 9 ruang kerja interaktif plus 6 rute publik & 3 rute otentikasi dengan kontras tinggi (`#141414`/`#343432`/`#595955` di atas `#F8F7F4`/`#FFFFFF`, aksen `#E5EAAE`, `#DCD3F4`, `#F6D8BE`) dan tanpa luapan horizontal pada `390x844` maupun `1440x900`.
- **State & Sinkronisasi (`web/src/context/SignovaContext.tsx`, `web/src/services/signovaService.ts`)**: Memuat katalog kamus, konteks, varian regional, jadwal belajar, serta kontribusi dari Supabase sambil menyediakan fallback katalog lokal saat koneksi offline.
- **Pipeline AI (`ai/scripts/*`, `web/src/ai/*`, `web/src/hooks/useBrowserSignInference.ts`)**: Kesesuaian 1:1 antara ekstraksi kanonik Python (`126` fitur Left/Right + normalisasi relatif pergelangan tangan + `30` frame) dan pelacakan langsung `@mediapipe/tasks-vision` + klasifikasi `GruSequentialClassifier` di peramban.
