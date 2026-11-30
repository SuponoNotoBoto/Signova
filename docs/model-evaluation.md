# Rancangan Model AI & Protokol Evaluasi Signova

## 1. Spesifikasi Arsitektur Baseline (PRD Bagian 19)

- **Masukan**: Urutan `30` frame x `126` fitur koordinat tangan (`Left` `0..62`, `Right` `63..125`, ternormalisasi terhadap pergelangan tangan dan rentang telapak `wrist -> middle MCP`).
- **Arsitektur `ai/scripts/train_model.py`**:
  1. `Input(shape=(30, 126))`
  2. `Masking(mask_value=0.0)`
  3. `GRU(64, return_sequences=True)`
  4. `GRU(32)`
  5. `Dense(64, activation='relu')`
  6. `Dropout(0.3)`
  7. `Dense(num_classes, activation='softmax')`
- **Pelatihan**: Optimizer `Adam`, loss `sparse_categorical_crossentropy`, `batch_size=32`, maksimum `50` epoch dengan `EarlyStopping(restore_best_weights=True)`.
- **Ekspor Peramban (`ai/scripts/export_model.py`)**: Mengonversi model ke format TensorFlow.js (`model.json`) sekaligus menghasilkan `signova_gru_weights.json` dan `model_metadata.json` agar [`GruSequentialClassifier`](file:///d:/Project%20VS%20code/Signova/web/src/ai/sign-classifier.ts) berjalan deterministik di peramban.

## 2. Desain Eksperimen Komparatif (PRD Bagian 21.8)

Notebook reproduksi tersedia di [`ai/notebooks/01_signova_comparative_experiments.ipynb`](file:///d:/Project%20VS%20code/Signova/ai/notebooks/01_signova_comparative_experiments.ipynb) untuk menjalankan eksperimen A sampai H setelah rekaman nyata penutur asli terkumpul:

- **Eksperimen A & B**: GRU + 126 fitur tangan vs fitur tambahan postur/ekspresi.
- **Eksperimen C & D**: Dampak `ContextRecognitionGraph` dan ambang kepercayaan (`high >= 0.75`, `verify >= 0.50`, `low >= 0.30`) terhadap Unknown-Sign FAR & Known-Sign FRR (`evaluate_model.py`).
- **Eksperimen E & F**: Evaluasi pengambilan kamus Top-k Lens dengan `Top-1`, `Recall@3`, `Recall@5`, `MRR`, dan penolakan kueri tak dikenal (`evaluate_similarity.py`).
- **Eksperimen G & H**: Keselarasan temporal DTW pada Coach serta pemecahan akurasi per wilayah dan varian (`by_region`, `by_variant`).

## 3. Status Publikasi Model Saat Ini

Bobot model terlatih **belum dipublikasikan** pada repositori ini karena menunggu pengumpulan video penutur asli yang memiliki izin penggunaan penuh. Tidak ada angka akurasi atau metrik model fiktif yang dicantumkan; saat ini hanya fungsi perhitungan metrik pada pipeline AI dan inferensi peramban yang telah terverifikasi dengan pengujian unit.
