# Dokumentasi Dataset & Tata Kelola Multi-Wilayah BISINDO

Signova dirancang untuk menghormati keberagaman BISINDO di berbagai daerah Indonesia dan mencegah penyamarataan satu variasi lokal sebagai representasi nasional tanpa bukti.

## Kebijakan Tata Kelola (PRD Bagian 20)

1. **Verifikasi Sumber & Izin**: Setiap entri metadata sampel (`ai/scripts/collect_data.py`) wajib menyimpan `gloss`, `variant_code`, `region`, `anonymized_signer_id`, `source`, `license`, serta boolean `consent`.
2. **Audit Kelengkapan & Keseimbangan (`ai/scripts/inspect_dataset.py`)**: Menghasilkan laporan distribusi per gloss, wilayah, varian, sumber, dan penutur, sekaligus mengeluarkan peringatan otomatis bila jumlah penutur kurang dari `3` orang atau terjadi ketimpangan distribusi kelas maupun wilayah tunggal.
3. **Harmonisasi Label Tanpa Menghapus Variasi (`ai/scripts/harmonize_labels.py`)**:
   - Mendukung mode `vocabulary` (pengelompokan gloss kanonik terverifikasi) maupun `variant` (`GLOSS__VARIANT_CODE`).
   - Mempertahankan `region` serta `raw_gloss` asli dan menandai gloss yang berasal dari beberapa sumber berbeda agar diperiksa validator manusia sebelum digabungkan.
4. **Kualitas Teknis Kontribusi (`ai/scripts/inspect_video_quality.py` & Edge Function `contribution-quality-audit`)**:
   - Memeriksa resolusi minimal, FPS, durasi wajar isyarat terisolasi, kecerahan rata-rata, ketajaman Laplacian, rasio frame beku, serta duplikasi SHA-256.
   - Hasil selalu berstatus `human_review_required: true` agar variasi isyarat daerah tidak pernah ditolak secara otomatis oleh aturan teknis.

## Protokol Pemisahan *Signer-Independent* (`ai/scripts/preprocess_data.py`)

- Seluruh sampel dikelompokkan berdasarkan `anonymized_signer_id`.
- Penutur pada himpunan `train`, `val`, dan `test` dipastikan terpisah total (`disjoint`), sehingga akurasi evaluasi mencerminkan generalisasi ke penutur baru.
- Apabila jumlah penutur berbeda kurang dari `3`, skrip melaporkan keterbatasan tersebut secara eksplisit alih-alih melakukan kebocoran penutur (*signer leakage*).
- Setiap keluaran praproses menghasilkan `coach_references.json` (PRD 20.9) dan `dataset_version.json` (PRD 20.10).
