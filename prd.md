# PRODUCT REQUIREMENTS DOCUMENT

# SIGNOVA

**A New Way to Connect.**

*AI-Powered Sign Language Communication, Discovery & Learning Platform*

---

## Document Information

| Attribute | Description |
|---|---|
| Product Name | Signova |
| Version | 1.2 |
| Previous Version | 1.1 |
| Status | Approved Product Requirements |
| Platform | Responsive Web Application |
| Product Category | Artificial Intelligence, Assistive Technology, Education |
| Primary Language | Bahasa Indonesia |
| Sign Language | Bahasa Isyarat Indonesia (BISINDO) |
| Target Region | Indonesia |
| Regional Focus | General BISINDO with Multi-Regional Support |
| Primary SDG | SDG 10 — Reduced Inequalities |
| Supporting SDGs | SDG 4 and SDG 16 |

---

# 0. CHANGELOG

## Version 1.2

### Scope Changes

- Menghapus fokus khusus terhadap BISINDO Surabaya.
- Memperluas target pengguna menjadi pengguna BISINDO secara umum di Indonesia.
- Menggunakan pendekatan dataset multi-regional tanpa memprioritaskan kota tertentu.
- Mempertahankan dokumentasi variasi regional BISINDO.
- Menyesuaikan strategi training dan evaluasi model dengan keragaman sumber dataset.
- Menyesuaikan metadata kamus, pembelajaran, dan kontribusi komunitas.
- Menghapus pembatasan geografis terhadap kontribusi pengguna.

### Retained AI Features

1. Real-Time BISINDO Recognition.
2. Context-Aware Recognition.
3. AI Smart Sentence Builder.
4. Confidence & Error Detection.
5. AI Sign Coach.
6. AI Adaptive Learning.
7. AI Visual Dictionary Search.
8. AI Dataset Quality Assistant.

### Retained Product Modules

- Signova Communicate.
- Signova Coach.
- Signova Lens.
- Signova Community.

### Technical Changes

Tidak terdapat perubahan terhadap technology stack utama.

Perubahan berfokus pada cakupan produk, strategi dataset, metadata regional, pengujian model, dan representasi bahasa isyarat.

---

# 1. EXECUTIVE SUMMARY

Signova merupakan platform komunikasi, pencarian, dan pembelajaran Bahasa Isyarat Indonesia (BISINDO) berbasis web yang memanfaatkan Artificial Intelligence, Computer Vision, Natural Language Processing, dan algoritma pembelajaran adaptif.

Signova dirancang untuk membantu komunikasi antara pengguna BISINDO dan masyarakat yang belum memahami bahasa isyarat melalui pengenalan isyarat berbasis kamera, penyusunan pesan, konversi teks menjadi suara, transkripsi suara, dan ruang percakapan digital.

Selain komunikasi, Signova menyediakan pembelajaran bahasa isyarat berbasis AI, pencarian kosakata melalui kamera, kamus BISINDO, serta kontribusi komunitas dengan mekanisme pemeriksaan kualitas teknis dan validasi manusia.

Signova tidak dibatasi pada kota, provinsi, atau wilayah tertentu. Platform ditujukan untuk pengguna BISINDO secara umum di Indonesia dengan tetap menghormati keragaman bahasa isyarat antarwilayah.

Cakupan pengenalan AI ditentukan berdasarkan kosakata, variasi isyarat, dan sumber dataset yang telah tersedia, diverifikasi, serta digunakan dalam pelatihan model.

Signova memiliki empat modul utama:

1. Signova Communicate.
2. Signova Coach.
3. Signova Lens.
4. Signova Community.

Seluruh modul memanfaatkan fondasi AI, struktur data, database, dan sumber daya bahasa isyarat yang saling terintegrasi.

Signova merupakan teknologi asistif, bukan pengganti juru bahasa isyarat profesional.

---

# 2. PRODUCT IDENTITY

## 2.1 Product Name

Signova.

Signova berasal dari kombinasi:

- Sign: bahasa isyarat.
- Nova: inovasi dan sesuatu yang baru.

Nama tersebut merepresentasikan inovasi teknologi dalam membangun komunikasi yang lebih inklusif.

## 2.2 Tagline

**A New Way to Connect.**

## 2.3 Product Positioning

AI-Powered Sign Language Communication, Discovery & Learning Platform.

## 2.4 Product Values

- Accessibility.
- Inclusivity.
- Communication autonomy.
- Human connection.
- Transparency.
- Privacy.
- Language preservation.
- Cultural and linguistic diversity.
- Responsible artificial intelligence.

---

# 3. BACKGROUND AND PROBLEM STATEMENT

## 3.1 Background

Perbedaan bahasa dapat menciptakan hambatan komunikasi antara pengguna BISINDO dan masyarakat yang belum memahami bahasa isyarat.

Hambatan tersebut dapat terjadi dalam lingkungan pendidikan, pekerjaan, pelayanan publik, transportasi, kesehatan, dan kehidupan sehari-hari.

Selain hambatan komunikasi, terdapat kebutuhan terhadap media pembelajaran BISINDO yang interaktif, pencarian referensi bahasa isyarat, dokumentasi variasi regional, serta pengembangan dataset yang berkualitas.

BISINDO memiliki keragaman penggunaan dan variasi isyarat. Oleh karena itu, sistem pengenalan bahasa isyarat tidak seharusnya menganggap seluruh variasi sebagai satu bentuk yang seragam.

Perkembangan computer vision dan machine learning memberikan peluang untuk membangun teknologi asistif yang mampu membantu komunikasi dan pembelajaran dengan tetap memperhatikan keterbatasan model.

## 3.2 Problem Identification

| ID | Problem |
|---|---|
| P-01 | Hambatan komunikasi antara pengguna BISINDO dan masyarakat umum |
| P-02 | Keterbatasan akses juru bahasa isyarat pada situasi tertentu |
| P-03 | Media pembelajaran BISINDO kurang interaktif |
| P-04 | Keragaman variasi BISINDO antarwilayah |
| P-05 | Risiko kesalahan prediksi AI |
| P-06 | Kesulitan mencari arti isyarat tanpa mengetahui nama katanya |
| P-07 | Keterbatasan feedback dalam latihan mandiri |
| P-08 | Materi pembelajaran belum menyesuaikan kebutuhan masing-masing pengguna |
| P-09 | Keterbatasan dataset BISINDO berkualitas |
| P-10 | Pemeriksaan kualitas teknis kontribusi video membutuhkan waktu |
| P-11 | Risiko model AI kurang mampu mengenali variasi isyarat yang tidak terwakili dalam dataset |

## 3.3 Problem Statement

Bagaimana mengembangkan platform komunikasi dan pembelajaran BISINDO berbasis web yang mampu mengenali isyarat, membantu komunikasi dua arah, menyediakan pencarian visual dan pembelajaran adaptif, serta mengakomodasi keragaman BISINDO secara bertanggung jawab?

---

# 4. VISION AND MISSION

## 4.1 Vision

Mewujudkan ekosistem komunikasi dan pembelajaran bahasa isyarat yang inklusif, mudah diakses, serta didukung teknologi kecerdasan buatan yang bertanggung jawab bagi pengguna BISINDO di Indonesia.

## 4.2 Mission

1. Mengurangi hambatan komunikasi melalui teknologi asistif.
2. Mengembangkan pengenalan BISINDO berbasis kamera.
3. Memfasilitasi komunikasi dua arah.
4. Membantu pembelajaran BISINDO secara interaktif dan adaptif.
5. Mempermudah pencarian kosakata melalui isyarat visual.
6. Mendukung dokumentasi keragaman BISINDO.
7. Mengembangkan dataset melalui kolaborasi komunitas.
8. Menjaga transparansi, privasi, dan kendali pengguna.
9. Menghormati variasi bahasa isyarat tanpa menetapkan satu wilayah sebagai standar seluruh Indonesia.

---

# 5. PRODUCT GOALS AND NON-GOALS

## 5.1 Primary Goals

- Mengenali kosakata BISINDO yang tersedia dalam model.
- Mengubah hasil pengenalan menjadi teks dan suara.
- Mendukung komunikasi dua arah.
- Menyediakan pengenalan berdasarkan konteks.
- Menangani prediksi dengan tingkat keyakinan rendah.
- Menyediakan pencarian referensi bahasa isyarat melalui kamera.
- Mendukung pengguna BISINDO tanpa pembatasan geografis.
- Memenuhi seluruh kebutuhan struktur data proyek akademik.

## 5.2 Secondary Goals

- Membantu pengguna berlatih BISINDO.
- Memberikan rekomendasi latihan personal.
- Mengembangkan kamus BISINDO multi-regional.
- Meningkatkan kualitas teknis dataset.
- Mempermudah kontribusi dan validasi komunitas.
- Memperluas cakupan kosakata dan variasi isyarat secara bertahap.

## 5.3 Non-Goals

Signova versi MVP tidak bertujuan untuk:

- Mengenali seluruh kosakata BISINDO di Indonesia.
- Menguasai seluruh variasi regional BISINDO sejak versi pertama.
- Menerjemahkan percakapan BISINDO bebas secara sempurna.
- Menggantikan juru bahasa isyarat profesional.
- Menentukan maksud pengguna tanpa konfirmasi.
- Memberikan diagnosis kesehatan atau interpretasi hukum.
- Mengidentifikasi identitas pengguna melalui wajah.
- Menghasilkan bahasa isyarat menggunakan AI video generator.
- Menggunakan avatar 3D sebagai penerjemah utama.
- Melakukan training otomatis terhadap setiap rekaman pengguna.
- Menentukan kompetensi BISINDO berdasarkan skor AI.
- Menetapkan satu variasi regional sebagai bentuk BISINDO yang paling benar.

---

# 6. SUSTAINABLE DEVELOPMENT GOALS

## 6.1 SDG 10 — Reduced Inequalities

Signova mendukung akses komunikasi yang lebih inklusif.

Relevansi utama: Target 10.2 mengenai inklusi sosial, ekonomi, dan politik.

## 6.2 SDG 4 — Quality Education

Signova menyediakan referensi, pembelajaran, latihan interaktif, dan pembelajaran adaptif.

Relevansi utama: Target 4.5 mengenai kesetaraan akses pendidikan.

## 6.3 SDG 16 — Peace, Justice and Strong Institutions

Signova berpotensi mendukung komunikasi yang lebih mudah diakses dalam pelayanan publik.

Dampak aktual terhadap SDGs harus dibuktikan melalui evaluasi pengguna.

---

# 7. TARGET USERS

## 7.1 Primary Users

- Pengguna BISINDO di Indonesia.
- Anggota komunitas Tuli.
- Masyarakat umum yang belum memahami bahasa isyarat.
- Pengguna yang membutuhkan komunikasi asistif.

## 7.2 Secondary Users

- Mahasiswa.
- Pelajar.
- Tenaga pendidik.
- Keluarga pengguna BISINDO.
- Petugas administrasi.
- Petugas pelayanan publik.
- Pembelajar BISINDO.

## 7.3 Supporting Users

- Kontributor komunitas.
- Validator BISINDO.
- Pengelola dataset.
- Administrator.
- Peneliti.
- Developer.

## 7.4 Geographic Scope

Signova memiliki cakupan target pengguna nasional.

Pengguna dari berbagai wilayah di Indonesia dapat mengakses platform, menggunakan fitur komunikasi, mempelajari referensi, dan berkontribusi dalam pengembangan sumber daya BISINDO.

Tidak terdapat kewajiban memilih satu wilayah tertentu sebelum menggunakan fitur dasar.

Preferensi wilayah dapat digunakan secara opsional untuk menampilkan referensi yang lebih relevan.

## 7.5 Initial Use Cases

- Percakapan sehari-hari.
- Lingkungan pendidikan.
- Administrasi.
- Pelayanan publik.
- Pembelajaran BISINDO.
- Pencarian kosakata.

Pemilihan kosakata awal didasarkan pada kebutuhan penggunaan, ketersediaan dataset, dan validasi linguistik, bukan lokasi geografis tertentu.

---

# 8. PRODUCT ECOSYSTEM

Signova memiliki empat modul produk yang saling terintegrasi.

## 8.1 Signova Communicate

Modul komunikasi berbasis AI.

Features:

- Real-Time Recognition.
- Context-Aware Recognition.
- Confidence-Aware Recognition.
- Smart Sentence Builder.
- Sign-to-Text.
- Sign-to-Speech.
- Speech-to-Text.
- Text-to-Sign Reference.
- Manual Text Input.
- Live Conversation Room.

## 8.2 Signova Coach

Modul pembelajaran bahasa isyarat.

Features:

- Interactive Sign Learning.
- AI Motion Feedback.
- Adaptive Learning.
- Spaced Repetition.
- Learning Progress.
- Personalized Practice Recommendations.

## 8.3 Signova Lens

Modul eksplorasi dan pencarian bahasa isyarat.

Features:

- BISINDO Sign Library.
- Text-Based Dictionary Search.
- Camera-Based Visual Dictionary Search.
- Sign Similarity Matching.
- Regional Variants.
- Verified Video References.
- Bookmarks.

## 8.4 Signova Community

Modul pengembangan sumber daya bahasa isyarat.

Features:

- Vocabulary Contribution.
- Regional Variant Contribution.
- Video Submission.
- AI Dataset Quality Assistant.
- Human Validation.
- Dataset Versioning.
- Model Management.

---

# 9. AI FEATURE INVENTORY

| ID | AI Feature | Module | Priority |
|---|---|---|---|
| AI-01 | Real-Time BISINDO Recognition | Communicate | P0 |
| AI-02 | Context-Aware Recognition | Communicate | P0 |
| AI-03 | Smart Sentence Builder | Communicate | P0 |
| AI-04 | Confidence & Error Detection | Communicate | P0 |
| AI-05 | AI Sign Coach | Coach | P1 |
| AI-06 | Adaptive Learning | Coach | P1 |
| AI-07 | Visual Dictionary Search | Lens | P1 |
| AI-08 | Dataset Quality Assistant | Community | P1 |

P0 merupakan kebutuhan inti produk.

P1 merupakan fitur pengembangan setelah fondasi AI berfungsi.

Visual Dictionary Search berbasis top-k dapat dimasukkan ke Academic Core MVP apabila model pengenalan sudah memenuhi kebutuhan pengujian awal.

Seluruh fitur tidak harus menggunakan model deep learning terpisah. Beberapa fitur menggunakan algoritma statistik, struktur data, similarity matching, dan rule-based processing.

---

# 10. SIGNOVA COMMUNICATE

## 10.1 Real-Time BISINDO Recognition

Feature ID: F-01.

Priority: P0.

### Description

Pengenalan kosakata BISINDO melalui kamera menggunakan landmark-based temporal recognition.

### Functional Requirements

- Camera permission.
- Camera activation and deactivation.
- Camera device selection.
- One-hand and two-hand tracking.
- Hand landmark extraction.
- Relevant face and pose landmarks.
- Static sign recognition.
- Dynamic sign recognition.
- Temporal sequence processing.
- Candidate prediction.
- Recognition confidence.
- Alternative candidates.
- Manual start and stop.
- Unknown-sign handling.
- User confirmation.
- Manual text fallback.

### Recognition Pipeline

Camera Input → Landmark Detection → Feature Normalization → Temporal Sequence → GRU → Candidate Prediction → Context Ranking → Confidence Validation → User Confirmation.

### Multi-Regional Recognition

Model dapat dilatih menggunakan dataset BISINDO dari berbagai sumber dan wilayah yang telah diverifikasi.

Beberapa variasi isyarat yang memiliki makna sama dapat dipetakan ke kosakata yang sama apabila pemetaan tersebut telah tervalidasi.

Variasi yang memiliki makna atau penggunaan berbeda harus dipertahankan sebagai entri terpisah jika diperlukan.

Model tidak mengasumsikan bahwa seluruh pengguna BISINDO melakukan gerakan dengan bentuk yang identik.

### Acceptance Criteria

- Kamera berfungsi pada browser yang didukung.
- Model mengenali kosakata dalam cakupannya.
- Pengguna dapat menghentikan pengenalan.
- Pengguna dapat memperbaiki hasil.
- Prediksi tidak langsung dikirim tanpa konfirmasi.
- Gerakan di luar cakupan tidak diperlakukan sebagai prediksi pasti.
- Input manual tersedia ketika model atau kamera gagal.
- Cakupan kosakata dan variasi yang didukung dapat diperiksa pengguna.

### MVP Limitation

MVP menggunakan isolated sign recognition, yaitu pengenalan satu isyarat per giliran dengan segmentasi manual.

Continuous sign language recognition merupakan pengembangan lanjutan.

---

## 10.2 Two-Way Communication

Feature ID: F-02.

Priority: P0.

### Supported Communication Modes

1. Sign-to-Text.
2. Sign-to-Speech.
3. Speech-to-Text.
4. Text-to-Sign Reference.
5. Manual Text.

### Sign-to-Text and Speech

Pengguna memperagakan isyarat, memeriksa hasil, menyusun pesan, dan mengonfirmasi sebelum pesan ditampilkan atau dibacakan.

### Speech-to-Text

Pengguna berbicara melalui mikrofon.

Sistem menghasilkan transkripsi yang dapat diedit dan dikonfirmasi.

### Text-to-Sign Reference

Sistem mencari video kosakata atau frasa sesuai teks pengguna berdasarkan referensi BISINDO yang tersedia.

Apabila terdapat beberapa variasi regional, pengguna dapat melihat dan memilih referensi yang relevan.

Fitur ini bukan penerjemahan otomatis seluruh kalimat bahasa Indonesia ke dalam tata bahasa BISINDO.

### Acceptance Criteria

- Pesan yang dikonfirmasi dapat ditampilkan.
- Text-to-Speech berfungsi pada browser yang mendukung.
- Transkripsi dapat diedit.
- Input manual tersedia.
- Video referensi hanya ditampilkan apabila tersedia dan tervalidasi.

---

## 10.3 Context-Aware Recognition

Feature ID: F-03.

Priority: P0.

### Description

Sistem mempertimbangkan konteks percakapan untuk membantu pemeringkatan ulang kandidat pengenalan.

### Supported Contexts

- Percakapan umum.
- Pendidikan.
- Administrasi dan pelayanan publik.
- Kesehatan.
- Transportasi.
- Perbelanjaan.

### Context Graph

Graph terdiri dari:

- Context nodes.
- Vocabulary nodes.
- Sign variant nodes.
- Related vocabulary nodes.

Edges memiliki bobot relevansi berdasarkan data dan validasi.

### Proposed Scoring

Final Score = α × Model Score + β × Context Relevance.

Dengan α + β = 1.

Context score harus dinormalisasi sebelum digabungkan.

Bobot dipilih menggunakan validation dataset.

### Requirements

- Context selection.
- Weighted candidate reranking.
- Context explanation.
- Alternative candidate preservation.
- Unknown-sign rejection.

### Regional Consideration

Wilayah bukan syarat wajib pengenalan.

Preferensi regional dapat digunakan sebagai informasi tambahan untuk pencarian referensi, tetapi tidak boleh secara otomatis menghapus kandidat isyarat yang valid.

### Acceptance Criteria

- Context Graph dapat dijalankan dan diuji.
- Pengaruh konteks dapat dibandingkan dengan baseline.
- Kandidat di luar konteks tidak otomatis dihapus.
- Konteks tidak boleh mengubah prediksi tidak valid menjadi prediksi pasti.

---

## 10.4 AI Smart Sentence Builder

Feature ID: F-04.

Priority: P0.

### Description

Membantu menyusun token pengenalan menjadi pesan bahasa Indonesia yang dapat dipahami.

### Functional Requirements

- Append recognized token.
- Insert token.
- Delete token.
- Edit token.
- Reorder token.
- Undo.
- Redo.
- Clear sentence.
- Preserve original tokens.
- Generate suggested sentence.
- Edit suggested sentence.
- Optional message formality.
- Confirm message.
- Copy.
- Speak.
- Send.

### AI Implementation

MVP menggunakan rule-based sentence processing.

Large Language Model dapat digunakan sebagai pengembangan opsional.

Apabila menggunakan layanan AI eksternal:

- Pengguna memperoleh informasi pemrosesan data.
- Data dikirim secara minimal.
- API key disimpan secara aman.
- Hasil AI tetap memerlukan konfirmasi.

### Data Structures

- Doubly Linked List.
- Stack.

### Acceptance Criteria

- Seluruh operasi token berfungsi.
- Undo dan redo dapat diuji.
- Token asli tetap tersedia.
- Usulan kalimat tidak menambahkan maksud baru.
- Pengguna dapat mengedit atau menolak usulan.
- Pesan dikirim setelah konfirmasi.

---

## 10.5 Confidence & Error Detection

Feature ID: F-05.

Priority: P0.

### Description

Mendeteksi ketidakpastian hasil pengenalan dan mengurangi risiko interpretasi yang salah.

### Functional Requirements

- Recognition confidence.
- Alternative predictions.
- No-sign detection.
- Unknown-sign handling.
- Low-confidence rejection.
- Recognition retry.
- Candidate correction.
- Manual fallback.

### Initial Threshold Proposal

| Score | Status |
|---|---|
| 85–100% | High model confidence |
| 60–84% | Requires verification |
| Below 60% | Low confidence |

Threshold merupakan konfigurasi eksperimen.

Threshold final ditentukan melalui validation dataset, calibration, dan unknown-sign testing.

Model confidence bukan jaminan probabilitas kebenaran.

### Acceptance Criteria

- Ketidakpastian dijelaskan melalui teks.
- Sistem dapat meminta pengulangan.
- Prediksi rendah tidak langsung diterima.
- Pengguna dapat memperbaiki hasil.
- False acceptance dan false rejection dapat diukur.
- Variasi yang belum terwakili dalam dataset tidak otomatis dianggap sebagai gerakan yang salah.

---

## 10.6 Live Conversation Room

Feature ID: F-06.

Priority: P0.

### Single Device Mode

Dua pengguna menggunakan perangkat yang sama secara bergantian.

### Dual Device Mode

Dua pengguna terhubung melalui Room Code atau QR Code.

### Functional Requirements

- Create room.
- Join room.
- Room code.
- QR code.
- Participant authorization.
- Participant status.
- Realtime messages.
- Sign-generated messages.
- Speech-generated messages.
- Manual messages.
- Message confirmation.
- Reconnection.
- Leave room.
- End conversation.
- Room expiration.
- Consent-based history.

### Technology

- Supabase Realtime.
- PostgreSQL.
- Queue.
- Authorized room access.

### Acceptance Criteria

- Dua pengguna dapat bergabung dalam satu ruang.
- Pesan yang dikonfirmasi dapat diterima.
- Pesan tidak dapat dibaca pengguna tanpa akses.
- Sistem menangani koneksi terputus.
- Riwayat bersifat sementara secara default.
- Penyimpanan permanen memerlukan persetujuan peserta.

---

# 11. SIGNOVA COACH

## 11.1 Interactive Sign Learning

Feature ID: F-07.

Priority: P1.

### Description

Pembelajaran BISINDO melalui referensi video, latihan kamera, dan feedback pengenalan.

### Functional Requirements

- Learning categories.
- Lesson selection.
- Verified reference videos.
- Learning objectives.
- Camera-based practice.
- Target vocabulary.
- Recognition feedback.
- Retry exercise.
- Lesson completion.
- Progress tracking.
- Regional reference information.

### Learning Flow

Choose Lesson → Watch Reference → Practice Sign → AI Analysis → Review Feedback → Retry or Complete → Update Progress.

### Regional Learning

Materi pembelajaran dapat menyediakan beberapa variasi isyarat yang telah tervalidasi.

Pengguna dapat memilih referensi berdasarkan ketersediaan dan kebutuhan pembelajaran.

Tidak ada kewajiban mengikuti variasi dari satu wilayah tertentu.

### Acceptance Criteria

- Materi menggunakan referensi tervalidasi.
- Kamera dapat digunakan untuk latihan.
- Feedback dapat dipahami.
- Progress tersimpan pada akun pengguna.
- Informasi variasi ditampilkan jika tersedia.

---

## 11.2 AI Sign Coach

Feature ID: F-08.

Priority: P1.

### Description

Membantu pengguna membandingkan gerakan latihan dengan referensi BISINDO yang tervalidasi.

### Analysis Dimensions

Apabila fitur dan data mendukung:

- Hand shape similarity.
- Hand position.
- Hand orientation.
- Motion direction.
- Temporal sequence.
- Relative movement speed.
- Body-relative placement.

### Technology

- MediaPipe.
- Dynamic Time Warping.
- Cosine Similarity.
- Temporal Feature Comparison.
- GRU.

### Processing Flow

Reference Sequence → User Practice Sequence → Feature Normalization → Temporal Alignment → Feature Comparison → Feedback Generation.

### Dynamic Time Warping

DTW digunakan untuk membandingkan rangkaian gerakan dengan durasi berbeda.

DTW membantu menyelaraskan urutan gerakan pengguna dengan referensi tanpa mengharuskan jumlah frame identik.

### Cosine Similarity

Digunakan untuk mengukur kemiripan representasi fitur tertentu.

Cosine similarity tidak secara mandiri menentukan validitas linguistik suatu isyarat.

### Feedback Examples

- Tangan belum terdeteksi secara konsisten.
- Perhatikan kembali posisi tangan pada referensi.
- Bandingkan arah gerakan dengan video.
- Coba ulangi dengan posisi kamera yang lebih jelas.
- Isyarat target berhasil dikenali.
- Analisis gerakan belum tersedia.

### Important Constraints

- Feedback tidak dianggap sebagai penilaian linguistik mutlak.
- Variasi regional harus diperhatikan.
- Variasi alami tidak otomatis dianggap salah.
- Perbandingan tidak hanya bergantung pada satu signer.
- Referensi pembanding harus relevan dengan variasi isyarat yang sedang dipelajari.
- Feedback spesifik harus divalidasi oleh pengguna atau pengajar BISINDO yang kompeten.

### Basic Coach

- Target-class recognition.
- Tracking feedback.
- Reference replay.
- Retry recommendation.

### Advanced Coach

- DTW-based alignment.
- Multi-reference similarity.
- Motion-specific feedback.
- Validated feature-level evaluation.

### Acceptance Criteria

- Pengguna dapat membandingkan video dan kamera.
- Feedback sesuai kemampuan model.
- Sistem menunjukkan kondisi analisis tidak tersedia.
- Feedback teknis dan linguistik dibedakan.
- Feedback spesifik dievaluasi terhadap penilaian manusia.

---

## 11.3 AI Adaptive Learning

Feature ID: F-09.

Priority: P1.

### Description

Menyusun rekomendasi latihan berdasarkan riwayat pembelajaran pengguna.

### Input Data

- Completed lessons.
- Practice attempts.
- Recognized target vocabulary.
- Unrecognized practice attempts.
- Repeated difficulties.
- Last practice date.
- Learning goals.
- Tracking quality.
- Selected reference variants.

### Functional Requirements

- Personalized recommendations.
- Vocabulary review scheduling.
- Difficulty adaptation.
- Practice history.
- Vocabulary review prioritization.
- Spaced repetition.
- Recommended next lesson.
- Learning progress visualization.

### Implementation

Menggunakan rule-based recommendation algorithm dan spaced repetition.

Tidak diperlukan deep learning tambahan pada MVP.

### Example Logic

- Kosakata yang jarang dilatih memperoleh prioritas pengulangan.
- Kosakata yang berulang kali belum dikenali dapat direkomendasikan untuk latihan ulang.
- Tracking buruk tidak langsung dihitung sebagai kegagalan pengguna.
- Materi lanjutan direkomendasikan berdasarkan penyelesaian prasyarat.

### Acceptance Criteria

- Rekomendasi berbeda sesuai riwayat pengguna.
- Jadwal review dapat diperbarui.
- Pengguna dapat memilih materi secara manual.
- Alasan rekomendasi dapat dipahami.
- Skor bukan bukti penguasaan BISINDO.

---

# 12. SIGNOVA LENS

## 12.1 BISINDO Sign Library

Feature ID: F-10.

Priority: P0 for basic library; P1 for expanded library.

### Description

Kamus digital BISINDO yang menyediakan kosakata, referensi video, kategori, dan variasi isyarat dari berbagai sumber dan wilayah.

### Functional Requirements

- Text search.
- Category filter.
- Optional region filter.
- Alphabetical browsing.
- Vocabulary detail.
- Reference video.
- Related vocabulary.
- Sign variants.
- Bookmarks.
- Report reference.
- Validation information.
- Source attribution.

### Categories

- Salam.
- Percakapan sehari-hari.
- Keluarga.
- Angka.
- Pendidikan.
- Makanan dan minuman.
- Transportasi.
- Pelayanan publik.
- Kesehatan.

### Region Handling

Filter wilayah bersifat opsional.

Pilihan default:

"Semua Wilayah."

Daftar wilayah ditampilkan berdasarkan data referensi yang tersedia.

Referensi dengan informasi wilayah yang belum diketahui harus diberi status yang sesuai, bukan diberikan label geografis tanpa bukti.

### Data Structures

Tree digunakan untuk hierarki kategori, kosakata, dan variasi.

Recursion digunakan untuk penelusuran dan agregasi.

Metadata wilayah digunakan sebagai atribut atau indeks pencarian tambahan sehingga pengguna tidak harus memilih wilayah sebelum mengakses kosakata.

### Acceptance Criteria

- Pencarian dan filter berfungsi.
- Referensi memiliki informasi sumber dan wilayah apabila diketahui.
- Hanya referensi yang disetujui yang dipublikasikan.
- Video tanpa izin penggunaan tidak ditampilkan.
- Tidak ada wilayah yang diposisikan sebagai standar seluruh BISINDO.

---

## 12.2 AI Visual Dictionary Search

Feature ID: F-11.

Priority: P1.

### Description

Mencari kosakata BISINDO melalui kamera berdasarkan pola gerakan yang diperagakan pengguna.

### Functional Requirements

- Camera-based search.
- Start and stop capture.
- Landmark extraction.
- Candidate retrieval.
- Top-k result list.
- Similarity or model score.
- Reference video comparison.
- Optional region filter.
- Vocabulary details.
- Retry search.
- Unknown-sign feedback.

### Academic MVP Approach

Menggunakan model GRU yang sama dengan Live Translator.

Pipeline:

Camera → MediaPipe → GRU → Top-k Predictions → Vocabulary Lookup → Reference Videos.

Pencarian hanya mencakup kelas kosakata yang tersedia dalam model.

### Expanded MVP Approach

Menggunakan feature embedding dan similarity search.

Pipeline:

Camera → Landmark Sequence → Feature Encoder → Vector Embedding → Similarity Search → Candidate References.

### Technology

- MediaPipe.
- GRU.
- Feature Embeddings.
- Cosine Similarity.
- Dynamic Time Warping.
- Optional PostgreSQL pgvector.

### Multi-Regional Search

Pencarian secara default mencakup seluruh referensi yang tersedia dan relevan.

Apabila hasil memiliki beberapa variasi regional, pengguna dapat membandingkannya.

Wilayah tidak digunakan untuk menolak kandidat secara otomatis.

### Important Constraints

- Kemiripan visual bukan jaminan kesamaan makna.
- Hasil ditampilkan sebagai kandidat.
- Referensi belum tervalidasi tidak dipublikasikan.
- Sistem dapat menyatakan tidak menemukan kandidat memadai.
- Embedding-based search tidak diklaim mendukung kosakata baru tanpa pengujian.

### Acceptance Criteria

- Pengguna dapat mencari melalui kamera.
- Beberapa kandidat ditampilkan jika tersedia.
- Kandidat terhubung dengan referensi kamus.
- Pengguna dapat membandingkan video.
- Unknown input ditangani.
- Top-k retrieval performance dapat diukur.

---

# 13. SIGNOVA COMMUNITY

## 13.1 Community Contribution

Feature ID: F-12.

Priority: P1.

### Description

Mendukung kontribusi sumber daya BISINDO dari komunitas di berbagai wilayah Indonesia.

### Contribution Types

- New vocabulary.
- Regional variation.
- Reference video.
- Vocabulary correction.
- Incorrect reference report.
- Training sample contribution.

### Functional Requirements

- Contribution form.
- Vocabulary label.
- Region or source information.
- Category.
- Description.
- Video upload.
- Video preview.
- Publication consent.
- Separate training consent.
- Submission history.
- Review status.
- Revision submission.

### Contribution Workflow

Submit Contribution → Technical Quality Check → Pending Human Review → Approve, Reject, or Request Revision → Publication or Dataset Eligibility.

### Regional Contribution Policy

- Kontribusi terbuka bagi berbagai wilayah Indonesia.
- Pengguna tidak diwajibkan berasal dari wilayah tertentu.
- Informasi asal variasi dicatat apabila diketahui.
- Variasi baru tidak langsung dianggap sebagai duplikasi atau kesalahan.
- Validator menentukan hubungan antara variasi dan kosakata berdasarkan bukti serta kompetensi linguistik.

### Acceptance Criteria

- Kontribusi tidak langsung dipublikasikan.
- Penggunaan training memerlukan persetujuan.
- Pengguna dapat melihat status.
- Validator dapat memberikan catatan.
- Keputusan dapat ditelusuri.

---

## 13.2 AI Dataset Quality Assistant

Feature ID: F-13.

Priority: P1.

### Description

Membantu memeriksa kualitas teknis video kontribusi sebelum validasi manusia.

### Technical Quality Checks

- Video format.
- Video resolution.
- Video duration.
- Lighting quality.
- Image blur.
- Frame continuity.
- Hand landmark availability.
- Relevant body landmark availability.
- Missing landmark ratio.
- Potential duplicate videos.
- Potential duplicate feature sequences.
- Possible label inconsistency for supported vocabulary.

### Technology

- MediaPipe.
- OpenCV.
- Video metadata analysis.
- Perceptual hashing.
- Feature similarity.
- Rule-based quality scoring.
- Optional anomaly detection.

### Processing Workflow

Upload Video → Metadata Inspection → Landmark Extraction → Quality Analysis → Technical Report → Human Validation Queue.

### Quality Report

- Check name.
- Status.
- Measured value.
- Warning.
- Suggested correction.
- Review requirement.

### Technical Status

- Passed.
- Requires Review.
- Re-upload Recommended.
- Processing Failed.

### Important Constraints

- AI hanya memeriksa kualitas teknis.
- AI tidak menentukan validitas BISINDO secara mandiri.
- Isyarat satu tangan tidak dianggap gagal karena tangan kedua tidak terdeteksi.
- Kebutuhan landmark disesuaikan dengan karakteristik kosakata.
- Label di luar cakupan model tetap dapat diperiksa manusia.
- Variasi regional yang belum dikenali tidak otomatis dianggap salah.
- Kemiripan visual tidak cukup untuk menetapkan duplikasi linguistik.

### Acceptance Criteria

- Metadata video dapat diperiksa.
- Landmark availability dapat dianalisis.
- Sistem memberikan laporan teknis yang dapat dibaca.
- Validator dapat mengoreksi rekomendasi teknis.
- Validitas bahasa tetap memerlukan pemeriksaan manusia.

---

## 13.3 Human Validation

Feature ID: F-14.

Priority: P1.

### Functional Requirements

- Validation queue.
- Contribution review.
- Reference comparison.
- Region verification when available.
- Source verification.
- Consent verification.
- Technical quality report.
- Validator notes.
- Approve.
- Reject.
- Request revision.
- Validation history.

### Acceptance Criteria

- Hanya validator berwenang dapat menyetujui kontribusi.
- Seluruh keputusan tercatat.
- Publikasi dan penggunaan training merupakan keputusan terpisah.
- Kontribusi yang disetujui tidak otomatis mengubah model aktif.
- Validasi variasi dilakukan oleh pihak yang memiliki kompetensi relevan.

---

# 14. USER ROLES AND PERMISSIONS

## 14.1 Guest

- Landing page.
- Basic Live Translator.
- Basic communication.
- Public dictionary.
- Visual dictionary search.
- Temporary conversation room.

## 14.2 Registered User

- Guest features.
- Bookmarks.
- Signova Coach.
- Adaptive learning.
- Learning progress.
- Profile.
- Optional conversation history.

## 14.3 Service Officer

- Registered user features.
- Public service contexts.
- Conversation room management.
- Service-related learning resources.

## 14.4 Contributor

- Submit vocabulary.
- Submit regional variants.
- Upload videos.
- View quality reports.
- View contribution status.
- Submit revisions.

## 14.5 Validator

- Review contributions.
- Inspect quality reports.
- Validate references.
- Approve or reject.
- Request revisions.

## 14.6 Administrator

- User management.
- Role management.
- Vocabulary management.
- Region management.
- Category management.
- Dataset management.
- Model management.
- Report management.
- Audit logs.

### Permission Matrix

| Feature | Guest | User | Officer | Contributor | Validator | Admin |
|---|---|---|---|---|---|---|
| Communicate | Yes | Yes | Yes | Yes | Yes | Yes |
| Lens | Yes | Yes | Yes | Yes | Yes | Yes |
| Saved Learning | No | Yes | Yes | Yes | Yes | Yes |
| Submit Contribution | No | No | No | Yes | Yes | Yes |
| Review Contribution | No | No | No | No | Yes | Yes |
| Manage Roles | No | No | No | No | No | Yes |
| Manage Models | No | No | No | No | No | Yes |

---

# 15. INFORMATION ARCHITECTURE

## 15.1 Public Website

- Landing Page.
- Features.
- How It Works.
- Public Dictionary.
- About Signova.
- Privacy Policy.
- Terms.
- Help.
- Login.
- Register.

## 15.2 Main Application Navigation

- Ringkasan.
- Communicate.
- Coach.
- Lens.
- Community.
- Pengaturan.

## 15.3 Communicate Pages

- Live Translator.
- Two-Way Communication.
- Conversation Hub.
- Create Room.
- Join Room.
- Active Conversation.

## 15.4 Coach Pages

- Learning Dashboard.
- Lesson Categories.
- Lesson Detail.
- Interactive Practice.
- AI Feedback.
- Adaptive Learning.
- Review Schedule.
- Learning History.

## 15.5 Lens Pages

- BISINDO Dictionary.
- Search by Text.
- Search by Sign.
- Candidate Results.
- Vocabulary Detail.
- Sign Variants.
- Bookmarks.

## 15.6 Community Pages

- Contribution Overview.
- New Contribution.
- Video Quality Check.
- Contribution Status.
- Contribution Detail.
- Revision Submission.

## 15.7 Management Pages

- Validator Workspace.
- Validation Queue.
- Contribution Review.
- Validation History.
- Admin Dashboard.
- User Management.
- Vocabulary Management.
- Region Management.
- Dataset Management.
- Model Management.
- Reports.
- Audit Logs.

---

# 16. PRIMARY USER FLOWS

## 16.1 Communication

Open Communicate → Select Context → Enable Camera → Perform Sign → Receive Candidates → Confirm or Correct → Sentence Builder → Speak, Copy, or Send.

## 16.2 Conversation Room

Create or Join Room → Connect Participant → Select Input Mode → Compose Message → Confirm → Send → End Session.

## 16.3 Visual Dictionary Search

Open Lens → Select Search by Sign → Enable Camera → Perform Sign → Retrieve Candidates → Compare References → Open Vocabulary Detail.

## 16.4 Learning

Open Coach → Select Lesson → Select Reference if Available → Watch Reference → Practice → Review Feedback → Retry or Complete → Update Progress.

## 16.5 Adaptive Learning

Open Coach → Review Recommendation → View Suggested Vocabulary → Practice → Update Review Schedule.

## 16.6 Contribution

Open Community → Select Contribution Type → Enter Source Information → Upload Video → Technical Quality Check → Review Report → Provide Consent → Submit.

## 16.7 Validation

Open Validation Queue → Inspect Technical Report → Review Video and Source Information → Verify Consent → Approve, Reject, or Request Revision.

---

# 17. UI/UX REQUIREMENTS

## 17.1 Platform

Signova merupakan responsive web application.

Target desain utama adalah desktop browser.

Signova bukan aplikasi native Android atau iOS.

## 17.2 Design Philosophy

- Human-centered.
- Accessibility-first.
- Contemporary editorial design.
- Premium functional workspace.
- Distinctive brand identity.
- Clear visual hierarchy.
- Natural Indonesian interface copy.

## 17.3 Visual Direction

Marketing pages mengutamakan komunikasi manusia melalui layout editorial.

Application pages mengutamakan fungsi dan task completion.

Avoid:

- Generic AI gradients.
- Excessive cards.
- Excessive badges.
- Decorative dashboards.
- Fake statistics.
- Fake testimonials.
- Unverified sign language imagery.
- Unnecessary animations.

## 17.4 Design System

Desain Figma Make yang telah disetujui menjadi acuan visual utama.

Jika diperlukan, palette berikut dapat digunakan sebagai referensi awal:

| Token | Proposed Value |
|---|---|
| Primary | #2448E8 |
| Deep Ink | #161B2B |
| Warm Canvas | #F7F6F2 |
| Surface | #FFFFFF |
| Muted Text | #626B7A |
| Border | #E2E5EA |
| Success | #16805B |
| Warning | #A16207 |
| Error | #B91C1C |

Typography mengikuti identitas visual yang sudah disetujui.

Kontras harus diuji.

## 17.5 Responsive Design

| Device | Reference Width |
|---|---:|
| Desktop | 1440 px |
| Laptop | 1280 px |
| Tablet | 768 px |
| Mobile Browser | 390 px |

## 17.6 Accessibility

Target WCAG 2.2 Level AA.

Requirements:

- Keyboard navigation.
- Visible focus.
- Descriptive labels.
- Appropriate contrast.
- Understandable status messages.
- Accessible dialogs.
- Clear camera and microphone states.
- Text alternatives for audio.
- Appropriate touch targets.
- Browser zoom compatibility.
- Reduced motion support.

## 17.7 Communicate Workspace

- Large camera preview.
- Recognition controls.
- Context selector.
- Prediction candidates.
- Confidence indicator.
- Sentence Builder.
- Manual input.
- Confirm, copy, speak, and send actions.

## 17.8 Coach Workspace

- Learning recommendations.
- Review schedule.
- Lesson progress.
- Reference video.
- User camera.
- Target vocabulary.
- Recognition status.
- Validated motion feedback.
- Practice history.

## 17.9 Lens Workspace

- Search by text.
- Search by sign.
- Camera capture.
- Top-k candidates.
- Category filters.
- Optional regional filters.
- Video comparison.
- Unknown-sign state.

## 17.10 Community Workspace

- Contribution form.
- Video upload.
- Source and region information.
- Technical quality report.
- Consent.
- Review status.
- Revision information.

## 17.11 Geographic Representation

- Tidak menampilkan kota tertentu sebagai fokus utama produk.
- Tidak menggunakan satu wilayah sebagai pilihan default wajib.
- Kamus menggunakan pilihan semua wilayah secara default.
- Informasi regional tetap tersedia ketika relevan.
- Cakupan model ditampilkan berdasarkan dataset aktual.

## 17.12 UX Writing

Preferred:

- Isyarat belum dikenali.
- Periksa kembali hasil pengenalan.
- Bandingkan dengan referensi.
- Kualitas rekaman perlu diperiksa.
- Silakan gunakan input teks.
- Variasi isyarat ini belum tersedia dalam model.

Avoid:

- Gerakan Anda pasti salah.
- AI selalu benar.
- Terjemahan dijamin akurat.
- Anda telah menguasai BISINDO.
- Seluruh variasi BISINDO telah didukung.

---

# 18. SHARED AI ARCHITECTURE

## 18.1 Architecture Overview

```text
                 SIGNOVA AI CORE
                        |
               MediaPipe Landmarks
                        |
               Feature Processing
                        |
        +---------------+---------------+
        |               |               |
      GRU             DTW          Quality Analysis
        |               |               |
   Recognition      Similarity      Technical Report
        |               |               |
 Context Graph      Sign Coach      Community Review
        |
 Confidence Engine
        |
        +-------------------------+
        |                         |
 Sentence Builder          Visual Dictionary
        |
 Communication Output

 Learning History
        |
 Recommendation Engine
        |
 Adaptive Learning
```

## 18.2 Recognition Engine

- Hand landmark extraction.
- Optional face and pose landmarks.
- Temporal sequence processing.
- GRU classification.
- Top-k candidates.

## 18.3 Context Engine

- Weighted graph.
- Context relevance.
- Candidate reranking.

## 18.4 Confidence Engine

- Confidence evaluation.
- Threshold selection.
- Unknown-sign testing.
- User confirmation.

## 18.5 Language Engine

- Rule-based sentence construction.
- Optional NLP or LLM.
- Message confirmation.

## 18.6 Similarity Engine

- Landmark sequence comparison.
- DTW.
- Cosine similarity.
- Optional embeddings.

Used by Coach and Lens.

## 18.7 Recommendation Engine

- Learning history.
- Practice prioritization.
- Spaced repetition.
- Adaptive learning.

## 18.8 Quality Engine

- Video metadata.
- Tracking quality.
- Frame continuity.
- Duplicate detection.
- Technical reporting.

## 18.9 Vocabulary Mapping Layer

Menghubungkan:

- Model prediction labels.
- Vocabulary entities.
- Verified sign variants.
- Reference videos.
- Source information.
- Regional metadata.

Lapisan ini memastikan hasil prediksi AI dapat dihubungkan dengan referensi yang tepat tanpa menghilangkan informasi variasi bahasa.

---

# 19. AI MODEL SPECIFICATION

## 19.1 Baseline Model

Gated Recurrent Unit (GRU).

## 19.2 Landmark Representation

MediaPipe Hand Landmarker menghasilkan 21 landmark per tangan.

Setiap landmark memiliki tiga koordinat.

Untuk dua tangan:

21 × 3 × 2 = 126 hand coordinate features.

Additional features:

- Hand presence masks.
- Body-relative position.
- Hand orientation.
- Pose landmarks.
- Relevant face landmarks.
- Temporal derivatives.

## 19.3 Initial Architecture

```text
Input Sequence
      |
GRU — 64 Units
      |
GRU — 32 Units
      |
Dense — 64 Units
      |
Dropout — 0.3
      |
Softmax Output
```

## 19.4 Initial Hyperparameters

| Parameter | Proposed Value |
|---|---|
| Sequence Length | 30 frames |
| Hand Coordinate Features | 126 |
| GRU Layer 1 | 64 |
| GRU Layer 2 | 32 |
| Dense Layer | 64 |
| Dropout | 0.3 |
| Optimizer | Adam |
| Batch Size | 32 |
| Maximum Epochs | 50 |
| Early Stopping | Enabled |

Seluruh parameter merupakan experimental baseline.

Dimensi input harus disesuaikan apabila additional features digunakan.

## 19.5 Label Strategy

Label model dapat menggunakan:

- Vocabulary-level classification.
- Variant-level classification.

Vocabulary-level classification mengelompokkan variasi yang telah diverifikasi memiliki makna yang sesuai.

Variant-level classification digunakan apabila variasi perlu dibedakan karena bentuk, penggunaan, atau maknanya.

Strategi final ditentukan berdasarkan kualitas dataset dan hasil evaluasi.

## 19.6 Inference

Primary strategy:

- Browser-based camera processing.
- Local landmark extraction.
- Compatible browser AI inference.

TensorFlow.js merupakan kandidat runtime awal.

Kompatibilitas harus diverifikasi melalui export dan inference testing.

FastAPI dapat digunakan sebagai fallback berdasarkan evaluasi privasi dan latensi.

## 19.7 Recognition Boundaries

- Isolated sign recognition.
- Manual segmentation.
- Limited supported vocabulary.
- Dataset-dependent regional coverage.

Unrestricted continuous recognition merupakan pengembangan lanjutan.

---

# 20. DATASET STRATEGY

## 20.1 Candidate Dataset Sources

- WL-BISINDO.
- Teman Isyarat Dataset.
- BISINDO Video Dataset.
- Other licensed BISINDO datasets.
- Community-contributed data.
- Independently collected data.

Tidak ada sumber dataset yang diprioritaskan hanya karena berasal dari wilayah tertentu.

Seluruh sumber harus diperiksa sebelum digunakan.

## 20.2 Dataset Verification

Check:

- License.
- Distribution rights.
- Usage consent.
- Regional origin.
- Vocabulary coverage.
- Signer metadata.
- Annotation quality.
- Recording quality.
- Label consistency.
- Variant information.

## 20.3 Multi-Regional Dataset Policy

Dataset dapat berasal dari berbagai wilayah Indonesia.

Prinsip utama:

1. Tidak membatasi pengumpulan data pada satu kota.
2. Mencatat sumber setiap sampel.
3. Mempertahankan metadata regional apabila tersedia.
4. Tidak menggabungkan label dari dataset berbeda tanpa pemeriksaan.
5. Tidak menganggap variasi gerakan sebagai noise.
6. Memeriksa ketidakseimbangan distribusi signer, kosakata, dan wilayah.
7. Menggunakan data yang telah memiliki izin penggunaan.
8. Menghindari klaim representasi nasional tanpa bukti.

Jika dataset awal hanya berasal dari satu atau beberapa wilayah, keterbatasan tersebut harus dijelaskan dalam dokumentasi model.

## 20.4 Dataset Targets

| Stage | Vocabulary Target |
|---|---:|
| Proof of Concept | 5–10 |
| Academic Core MVP | 10–20 |
| Expanded MVP | 30–50 |
| Future Development | 100+ |

Target merupakan jumlah kosakata yang direncanakan, bukan jaminan seluruh variasi regional dapat dikenali.

## 20.5 Independent Collection Proposal

- 8–10 signers sebagai target awal.
- 20–30 recordings per signer per vocabulary.
- Melibatkan signer dari latar penggunaan BISINDO yang beragam apabila memungkinkan.
- Target awal 30–50 vocabulary classes apabila feasible.

Example:

50 vocabulary classes × 8 signers × 20 recordings = 8,000 samples.

Jumlah tersebut merupakan contoh perencanaan, bukan jaminan model yang andal atau representatif secara nasional.

## 20.6 Dataset Collector

- Vocabulary selection.
- Variant selection.
- Optional region information.
- Anonymized signer ID.
- Recording.
- Preview.
- Delete invalid sample.
- Metadata.
- Sample counter.
- Export.

## 20.7 Preprocessing

- Video decoding.
- Landmark extraction.
- Hand assignment consistency.
- Missing landmark handling.
- Feature normalization.
- Body-relative positioning.
- Temporal resampling.
- Label encoding.
- Quality filtering.
- Cross-dataset label mapping.

Augmentation tidak boleh mengubah makna linguistik.

## 20.8 Dataset Splitting

Menggunakan signer-independent evaluation.

Example:

- Training: 7 signers.
- Validation: 1 signer.
- Testing: 2 signers.

Contoh tersebut berlaku untuk skenario pengumpulan dengan 10 signer.

Signer yang sama tidak boleh muncul dalam training dan final testing.

Jika data mencukupi:

- Leave-One-Signer-Out evaluation.
- Cross-dataset evaluation.
- Cross-regional evaluation.

Jika jumlah data tidak mencukupi, keterbatasan evaluasi harus dinyatakan.

## 20.9 Coach Reference Dataset

Store:

- Vocabulary ID.
- Sign variant ID.
- Validated reference sequence.
- Signer identifier.
- Landmark feature version.
- Quality information.
- Applicable comparison dimensions.

Gunakan beberapa referensi valid apabila memungkinkan.

## 20.10 Dataset Versioning

Each version includes:

- Version ID.
- Dataset sources.
- License records.
- Consent records.
- Vocabulary list.
- Known regional coverage.
- Variant coverage.
- Sample count.
- Preprocessing version.
- Quality report.
- Dataset split.
- Creation date.

---

# 21. MODEL TRAINING AND EVALUATION

## 21.1 Training Pipeline

Dataset Collection → Source Verification → Label Harmonization → Validation → Landmark Extraction → Preprocessing → Signer-Independent Split → GRU Training → Validation → Calibration → Final Testing → Model Export → Browser Compatibility Test → Integration.

## 21.2 Recognition Metrics

- Accuracy.
- Precision.
- Recall.
- Macro F1-score.
- Confusion matrix.
- Per-class performance.
- Unknown-sign false acceptance rate.
- Known-sign false rejection rate.
- Inference latency.
- Frames per second.

## 21.3 Regional and Variant Evaluation

Jika metadata dan jumlah sampel mencukupi, ukur:

- Performance by region.
- Performance by sign variant.
- Unseen-signer performance.
- Cross-dataset performance.
- Performance on underrepresented variants.

Perbedaan performa harus didokumentasikan.

Model tidak boleh diklaim mendukung seluruh BISINDO Indonesia hanya berdasarkan hasil pengujian satu dataset.

## 21.4 Coach Metrics

- Agreement with qualified human review.
- False corrective feedback rate.
- Feedback usefulness.
- Tracking quality.
- Practice completion.

## 21.5 Lens Metrics

- Top-1 accuracy.
- Recall@3.
- Recall@5.
- Mean Reciprocal Rank.
- Unknown-query rejection.
- Search latency.

## 21.6 Adaptive Learning Metrics

- Review completion.
- Recommendation acceptance.
- Vocabulary retention.
- User-rated usefulness.

## 21.7 Quality Assistant Metrics

- Technical issue detection rate.
- False flag rate.
- Human-review agreement.
- Duplicate detection performance.
- Processing latency.

## 21.8 Comparative Experiments

| Experiment | Configuration |
|---|---|
| A | GRU + Hand Landmarks |
| B | GRU + Additional Relevant Landmarks |
| C | Best Baseline + Context Graph |
| D | Best Baseline + Context Graph + Confidence Handling |
| E | Top-k Classifier Search |
| F | Embedding Search, if implemented |
| G | Coach Baseline vs DTW, if implemented |
| H | Cross-dataset or cross-regional evaluation, if feasible |

Seluruh eksperimen menggunakan prosedur evaluasi terdokumentasi.

Tidak diperbolehkan membuat hasil evaluasi fiktif.

---

# 22. DATA STRUCTURES AND ALGORITHMS

Seluruh struktur data wajib diimplementasikan secara eksplisit dan digunakan dalam fungsi aplikasi.

## 22.1 Stack

Use case:

- Sentence Builder undo and redo.

Operations:

- Push.
- Pop.
- Peek.
- IsEmpty.

Time complexity:

- Push: O(1) amortized.
- Pop: O(1).
- Peek: O(1).

Space complexity:

O(h), dengan asumsi setiap history operation berukuran konstan.

## 22.2 Queue

Use cases:

- Pending message processing.
- Contribution validation queue.

Operations:

- Enqueue.
- Dequeue.
- Front.
- IsEmpty.

Menggunakan linked queue atau circular buffer.

Time complexity:

- Enqueue: O(1).
- Dequeue: O(1).
- Front: O(1).

Space complexity: O(n).

Otorisasi server dan persistent queue ordering ditangani secara terpisah.

## 22.3 Doubly Linked List

Use case:

- Sentence token management.

Operations:

- Append.
- Insert.
- Delete.
- Update.
- Reorder.
- Traversal.

Time complexity:

- Insert at known node: O(1).
- Delete at known node: O(1).
- Search: O(n).
- Traversal: O(n).

Space complexity: O(n).

## 22.4 Tree

Use case:

- Dictionary category hierarchy.
- Vocabulary hierarchy.
- Sign variant hierarchy.
- Learning category hierarchy.

Example:

```text
BISINDO Dictionary
├── Percakapan Sehari-hari
│   ├── Vocabulary A
│   │   ├── Variant 1
│   │   └── Variant 2
│   └── Vocabulary B
├── Pendidikan
├── Transportasi
└── Pelayanan Publik
```

Metadata regional disimpan pada referensi atau variasi yang sesuai.

Time complexity:

Full traversal: O(n).

Space complexity: O(n).

## 22.5 Recursion

Use cases:

- Tree traversal.
- Vocabulary aggregation.
- Category rendering.

Time complexity: O(n).

Auxiliary space complexity: O(h), dengan h sebagai tree height.

## 22.6 Graph

Use case:

- Context-Aware Recognition.
- Related vocabulary relationships.
- Verified variant relationships.

Representation:

Weighted adjacency list.

Time complexity:

- BFS: O(V + E).
- Neighbor traversal: O(deg(v)).

Space complexity: O(V + E).

## 22.7 Dynamic Time Warping

Use case:

- Coach temporal sequence comparison.
- Optional visual search.

Untuk sequence dengan panjang n dan m:

- Time complexity: O(nm), dengan dimensi fitur tetap.
- Space complexity: O(nm) untuk full matrix.

Rolling-row implementation dapat mengurangi penggunaan memori jika alignment path tidak diperlukan.

## 22.8 Cosine Similarity

Use case:

- Feature comparison.
- Optional embedding search.

Time complexity: O(d) per vector comparison.

Zero-norm vectors harus ditangani secara eksplisit.

## 22.9 Spaced Repetition

Use case:

- Adaptive vocabulary review.

Implementasi awal menggunakan rule-based review intervals.

## 22.10 Academic Requirements Summary

| Requirement | Implementation |
|---|---|
| Stack | Sentence Builder |
| Queue | Message and Validation Processing |
| Linked List | Sentence Tokens |
| Tree | Dictionary Hierarchy |
| Recursion | Hierarchical Traversal |
| Graph | Context Recognition |
| Multi-user Database | Supabase PostgreSQL |

Setiap struktur data wajib memiliki:

- Source code.
- Unit tests.
- Operation explanation.
- Complexity analysis.
- Selection justification.
- Product demonstration.

---

# 23. SYSTEM ARCHITECTURE

## 23.1 Architecture Style

Modular client-server architecture dengan local AI inference sebagai pendekatan utama.

```text
                  SIGNOVA WEB
                       |
                Next.js / React
                       |
    +----------+-------+-------+----------+
    |          |               |          |
Communicate   Coach           Lens    Community
    |          |               |          |
    +----------+-------+-------+----------+
                       |
               Shared AI Services
                       |
               Application Services
                       |
                   Supabase
          +------------+-----------+
          |            |           |
         Auth      PostgreSQL    Storage
                       |
                    Realtime
```

## 23.2 Presentation Layer

- Responsive interface.
- Design system.
- Accessibility.
- Camera controls.
- Communication controls.

## 23.3 Application Layer

- Authentication.
- Conversation management.
- Sentence Builder.
- Dictionary search.
- Learning management.
- Contribution management.

## 23.4 AI Layer

- Landmark extraction.
- Feature processing.
- GRU inference.
- Context ranking.
- Confidence handling.
- Similarity analysis.
- Recommendation.
- Quality inspection.

## 23.5 Data Layer

- PostgreSQL.
- Supabase Storage.
- Supabase Realtime.
- Row Level Security.

---

# 24. TECHNOLOGY STACK

## 24.1 Frontend

| Technology | Function |
|---|---|
| Next.js | Web application framework |
| React | Component-based interface |
| TypeScript | Main application language |
| Tailwind CSS | Styling |
| shadcn/ui | Reusable components |
| Lucide | Icons |

## 24.2 Backend

| Technology | Function |
|---|---|
| Supabase | Backend platform |
| PostgreSQL | Relational database |
| Supabase Auth | Authentication |
| Supabase Realtime | Live conversation |
| Supabase Storage | Authorized video and asset storage |
| RLS | Access control |
| FastAPI | Optional AI backend |

## 24.3 Artificial Intelligence

| Technology | Function |
|---|---|
| Python | AI development |
| MediaPipe | Landmark extraction |
| GRU | Temporal sign classification |
| TensorFlow/Keras | Model training |
| OpenCV | Video analysis |
| NumPy | Feature processing |
| Scikit-learn | Model evaluation |
| TensorFlow.js | Candidate browser inference |
| DTW | Temporal similarity |
| Cosine Similarity | Feature similarity |
| Spaced Repetition | Adaptive review |
| Rule-Based NLP | Sentence assistance |
| LLM API | Optional sentence assistance |
| pgvector | Optional embedding search |

## 24.4 Browser APIs

- MediaDevices API.
- Web Speech API.
- Speech Synthesis.
- Speech Recognition where supported.
- Clipboard API.
- Optional Web Workers.

## 24.5 Development Tools

- Figma Make.
- Google Antigravity.
- Anti-slop skill.
- FigCraft as optional design workspace.
- Git.
- GitHub.
- Google Colab.

## 24.6 Testing and Deployment

- Vitest.
- Playwright.
- ESLint.
- Vercel.
- Supabase Cloud.

Library versions ditentukan setelah compatibility testing dan dikunci melalui dependency management.

---

# 25. DATABASE DESIGN

Seluruh tabel merupakan proposed logical schema.

Foreign keys, indexes, uniqueness constraints, access policies, dan migrations harus difinalisasi pada tahap implementasi.

## 25.1 Core User Tables

### profiles

- id.
- full_name.
- avatar_url.
- preferred_language.
- created_at.
- updated_at.

### user_roles

- user_id.
- role.
- granted_by.
- granted_at.

Roles tidak boleh diubah sendiri oleh ordinary users.

### user_preferences

- user_id.
- default_context_id.
- preferred_region_id (nullable).
- accessibility_preferences.
- communication_preferences.

Tidak ada default region yang diwajibkan.

## 25.2 Dictionary Tables

### regions

- id.
- name.
- province.
- description.

### categories

- id.
- parent_id.
- name.
- description.

### vocabulary

- id.
- label.
- description.
- category_id.
- created_at.
- updated_at.

### sign_variants

- id.
- vocabulary_id.
- region_id (nullable).
- regional_metadata_status.
- video_storage_path.
- usage_notes.
- source_information.
- validation_status.
- validated_by.
- created_at.

### vocabulary_relations

- source_vocabulary_id.
- target_vocabulary_id.
- relation_type.
- relevance_weight.

### bookmarks

- user_id.
- sign_variant_id.
- created_at.

## 25.3 Context Tables

### contexts

- id.
- name.
- description.

### context_vocabulary_relations

- context_id.
- vocabulary_id.
- relevance_weight.
- updated_at.

## 25.4 Communication Tables

### conversation_rooms

- id.
- room_code.
- created_by.
- status.
- history_enabled.
- expires_at.
- created_at.

### guest_sessions

- id.
- expires_at.
- created_at.

Guest sessions menggunakan secure authorization, bukan mengandalkan room code saja.

### room_participants

- id.
- room_id.
- user_id.
- guest_session_id.
- history_consent.
- joined_at.
- left_at.

### conversation_messages

- id.
- room_id.
- sender_participant_id.
- message_type.
- content.
- confirmed_at.
- created_at.

## 25.5 Learning Tables

### lessons

- id.
- category_id.
- title.
- description.
- difficulty.
- order_index.
- created_at.

### lesson_vocabulary

- lesson_id.
- sign_variant_id.
- order_index.

### learning_progress

- id.
- user_id.
- lesson_id.
- completion_status.
- completed_at.
- updated_at.

### practice_attempts

- id.
- user_id.
- lesson_id.
- sign_variant_id.
- model_version_id.
- recognition_result.
- target_recognized.
- tracking_quality.
- feedback_summary.
- created_at.

Raw camera video tidak disimpan secara default.

### vocabulary_review_schedule

- id.
- user_id.
- vocabulary_id.
- review_interval.
- next_review_at.
- last_review_at.
- completed_reviews.
- recommendation_reason.

### learning_recommendations

- id.
- user_id.
- lesson_id.
- vocabulary_id.
- reason.
- priority.
- status.
- created_at.

## 25.6 Similarity and Coach Tables

### sign_reference_features

- id.
- sign_variant_id.
- feature_version.
- reference_sequence_path.
- feature_metadata.
- validation_status.
- created_at.

### sign_embeddings

Optional table.

- id.
- sign_variant_id.
- embedding.
- embedding_model_version.
- created_at.

Vector dimensionality mengikuti feature encoder.

### coach_feedback_rules

- id.
- sign_variant_id.
- feature_dimension.
- feedback_rule.
- validation_status.
- validated_by.

## 25.7 Community Tables

### contributions

- id.
- contributor_id.
- contribution_type.
- vocabulary_label.
- region_id (nullable).
- source_information.
- category_id.
- video_storage_path.
- description.
- status.
- created_at.

### consent_records

- id.
- user_id.
- consent_type.
- policy_version.
- granted_at.
- withdrawn_at.

### contribution_consents

- contribution_id.
- consent_id.

Tabel penghubung memungkinkan publication consent dan training consent dicatat secara terpisah.

### contribution_quality_reports

- id.
- contribution_id.
- quality_engine_version.
- overall_status.
- processing_status.
- created_at.

### contribution_quality_checks

- id.
- quality_report_id.
- check_type.
- measured_value.
- status.
- warning_message.
- metadata.

### validation_records

- id.
- contribution_id.
- validator_id.
- decision.
- notes.
- reviewed_at.

## 25.8 Dataset and Model Tables

### dataset_sources

- id.
- name.
- source_url.
- license_information.
- regional_coverage.
- usage_conditions.
- verification_status.

### training_samples

- id.
- sign_variant_id.
- anonymized_signer_id.
- dataset_source_id.
- storage_path.
- consent_id.
- technical_quality_status.
- validation_status.

### dataset_versions

- id.
- version.
- source_metadata.
- sample_count.
- vocabulary_count.
- regional_coverage.
- variant_coverage.
- preprocessing_version.
- created_at.

### dataset_sample_membership

- dataset_version_id.
- training_sample_id.
- split_type.

### ai_model_versions

- id.
- dataset_version_id.
- version.
- model_storage_path.
- labels_storage_path.
- evaluation_metrics.
- supported_vocabulary.
- coverage_metadata.
- is_active.
- created_at.

### model_label_mappings

- model_version_id.
- model_label.
- vocabulary_id.
- sign_variant_id (nullable).

### model_evaluation_runs

- id.
- model_version_id.
- evaluation_type.
- dataset_reference.
- metrics.
- configuration.
- created_at.

## 25.9 Supporting Tables

- notifications.
- user_reports.
- audit_logs.
- application_settings.

---

# 26. SECURITY AND PRIVACY

## 26.1 Security

- HTTPS.
- Authentication.
- Row Level Security.
- Role-based access control.
- Room participant authorization.
- Input validation.
- File upload validation.
- Rate limiting.
- Secure API key management.
- Audit logging.
- Secure storage policies.

Service role credentials tidak boleh diekspos ke frontend.

## 26.2 Privacy

- Camera permission.
- No default camera recording.
- Purpose-limited landmark processing.
- No face identification.
- Opt-in conversation history.
- Participant consent.
- Separate publication and training consent.
- Protected contribution data.
- External AI processing disclosure.
- Data deletion requests.
- Disclosure of trained-model data withdrawal limitations.

Metadata wilayah tidak memerlukan alamat rumah atau lokasi GPS pengguna.

Informasi regional bahasa isyarat tidak digunakan untuk mengidentifikasi lokasi pribadi pengguna.

## 26.3 Responsible AI

- No fabricated predictions.
- No fabricated metrics.
- No unsupported language claims.
- No automatic linguistic validation.
- No silent reinterpretation of user intent.
- No guaranteed translation claims.
- No geographic coverage claims without evidence.
- Human confirmation remains central.

---

# 27. NON-FUNCTIONAL REQUIREMENTS

## 27.1 Initial Performance Targets

| Metric | Proposed Target |
|---|---|
| Camera processing | 20–30 FPS |
| Post-sign recognition latency P95 | ≤ 1 second |
| Local UI response | ≤ 300 ms |
| Realtime delivery P95 | ≤ 2 seconds under stable network |
| Browser model size | Preferably ≤ 15 MB |

Seluruh nilai merupakan engineering targets.

## 27.2 Reliability

- Model-loading recovery.
- Camera permission fallback.
- Microphone fallback.
- Realtime reconnection.
- Duplicate message handling.
- Temporary room cleanup.
- Video upload recovery.
- Quality processing failure state.

## 27.3 Compatibility

Primary:

- Chrome.
- Edge.

Secondary:

- Firefox.
- Safari.

Camera, microphone, speech recognition, dan model runtime harus diuji.

## 27.4 Maintainability

- Modular architecture.
- Reusable components.
- Type-safe implementation.
- Dependency locking.
- Unit testing.
- Versioned migrations.
- Model versioning.
- Dataset documentation.

---

# 28. MVP SCOPE

## Phase 1 — AI Proof of Concept

- 5–10 vocabulary classes.
- Dataset audit.
- Dataset source verification.
- MediaPipe.
- Preprocessing.
- GRU training.
- Signer-independent evaluation.
- Webcam testing.
- Browser inference test.
- Basic unknown-sign handling.

## Phase 2 — Academic Core MVP

- Landing Page.
- Authentication.
- Dashboard.
- Signova Communicate.
- Sign-to-Text.
- Text-to-Speech.
- Speech-to-Text or manual fallback.
- Context Graph.
- Smart Sentence Builder.
- Confidence-Aware Recognition.
- Conversation Room.
- Basic BISINDO Sign Library.
- Visual Dictionary Search using top-k predictions when feasible.
- Multi-user database.
- All mandatory data structures.
- Complexity documentation.

Target: 10–20 supported vocabulary classes.

## Phase 3 — Expanded Product MVP

- Signova Coach.
- DTW-based motion comparison.
- Validated AI feedback.
- Adaptive Learning.
- Spaced Repetition.
- Expanded Signova Lens.
- Community Contribution.
- AI Dataset Quality Assistant.
- Validator Workspace.
- Admin Workspace.
- Dataset management.
- Model management.
- Expanded variant coverage.

Target: 30–50 vocabulary classes where feasible.

## Phase 4 — Future Development

- Broader multi-regional datasets.
- Expanded vocabulary coverage.
- Continuous sign recognition.
- Automatic segmentation.
- Embedding-based open-vocabulary retrieval research.
- Advanced motion feedback.
- Mobile application.
- Verified avatar research.
- Public service integration.

## Feature Prioritization

| Feature | Academic MVP | Expanded MVP |
|---|---|---|
| Real-Time Recognition | Required | Required |
| Context Awareness | Required | Required |
| Smart Sentence Builder | Required | Required |
| Confidence Handling | Required | Required |
| Two-Way Communication | Required | Required |
| Conversation Room | Required | Required |
| Basic Dictionary | Required | Required |
| Lens Top-k Search | Conditional target | Required |
| AI Sign Coach | Optional basic prototype | Required |
| Adaptive Learning | Deferred | Required |
| Community Contribution | Deferred | Required |
| Dataset Quality Assistant | Deferred | Required |
| Embedding Search | Deferred | Optional |
| Continuous Recognition | Deferred | Deferred |

---

# 29. SUCCESS METRICS

## 29.1 Recognition Targets

- Supported vocabulary: 10–20 for Academic MVP.
- Signer-independent Macro F1: initial target ≥ 80%.
- Unknown-sign false acceptance: initial target ≤ 10%.
- Post-sign inference P95: initial target ≤ 1 second.
- Camera processing: initial target ≥ 20 FPS.

## 29.2 Coverage Metrics

- Number of supported vocabulary classes.
- Number of validated sign variants.
- Number of dataset sources.
- Number of represented signers.
- Documented regional coverage where known.
- Performance differences across available evaluation groups.

Tidak terdapat target cakupan seluruh provinsi pada Academic MVP.

## 29.3 Lens Metrics

- Recall@3.
- Recall@5.
- Candidate relevance.
- Unknown-query rejection.
- Search task completion.

## 29.4 Coach Metrics

- Human-review agreement.
- False corrective feedback rate.
- Feedback usefulness.
- Practice completion.

## 29.5 Adaptive Learning Metrics

- Recommendation usefulness.
- Review completion.
- Vocabulary retention.
- User control.

## 29.6 Quality Assistant Metrics

- Technical issue detection.
- False quality warnings.
- Reviewer agreement.
- Review time.

## 29.7 UX Targets

- Core task completion: initial target ≥ 85%.
- System Usability Scale: initial target ≥ 75.
- Successful room join: initial target ≥ 95%.
- Successful message delivery: initial target ≥ 95%.

## 29.8 Academic Targets

- All six required data structure and algorithm concepts implemented.
- Multi-user database functional.
- Unit tests available.
- Complexity analysis available.
- Website demonstrable.
- Model experiments reproducible.
- Scientific article supported by actual evidence.

---

# 30. TESTING STRATEGY

## 30.1 Unit Testing

- Stack.
- Queue.
- Linked List.
- Tree.
- Recursion.
- Graph.
- Context scoring.
- Confidence decisions.
- DTW.
- Cosine similarity.
- Recommendation logic.
- Quality checking rules.
- Model label mapping.

## 30.2 Integration Testing

- Authentication.
- Database.
- Camera.
- Model inference.
- Sentence Builder.
- Conversation Room.
- Dictionary retrieval.
- Learning progress.
- Review schedules.
- Contribution upload.
- Quality reports.
- Validation workflow.

## 30.3 AI Testing

- Static signs.
- Dynamic signs.
- One-hand signs.
- Two-hand signs.
- Unseen signers.
- Lighting variation.
- Background variation.
- Missing landmarks.
- No-sign input.
- Unknown signs.
- Similar signs.
- Incorrect selected context.
- Confidence thresholds.
- Available regional variants.

## 30.4 Multi-Regional Testing

Jika data mencukupi:

- Known variants from different sources.
- Regional variants with equivalent meanings.
- Visually similar signs with different meanings.
- Unseen regional variants.
- Cross-dataset generalization.

## 30.5 Coach Testing

- Multiple valid references.
- Different movement speeds.
- Regional variations.
- Tracking failures.
- Human-review comparison.

## 30.6 Lens Testing

- Known vocabulary.
- Top-k retrieval.
- Unknown vocabulary.
- Optional regional filters.
- Similar visual patterns.
- Reference availability.

## 30.7 Adaptive Learning Testing

- New users.
- Completed lessons.
- Repeated practice.
- Review scheduling.
- Missing history.
- Poor tracking.
- Manual material selection.

## 30.8 Quality Assistant Testing

- Corrupted video.
- Invalid format.
- Low resolution.
- Poor lighting.
- Missing landmarks.
- Duplicate samples.
- Valid single-hand signs.
- Unsupported vocabulary.
- Processing failures.

## 30.9 Accessibility Testing

- Keyboard navigation.
- Screen reader.
- Contrast.
- Zoom.
- Focus management.
- Dialogs.
- Responsive behavior.
- Status announcements.

## 30.10 User Acceptance Testing

When feasible, involve:

- Competent BISINDO users.
- Deaf community members.
- BISINDO educators.
- General users.
- Public service officers.

Peserta tidak dibatasi berdasarkan kota tertentu.

Keragaman peserta diupayakan sesuai akses, izin, dan sumber daya penelitian.

---

# 31. RISK ANALYSIS

| Risk | Impact | Mitigation |
|---|---|---|
| Dataset limitations | High | Restrict initial vocabulary |
| Regional variation | High | Variant metadata and validation |
| Cross-dataset label inconsistency | High | Label harmonization and human review |
| Underrepresented variants | High | Coverage monitoring and transparent limits |
| Low unseen-signer performance | High | Signer-independent evaluation |
| Incorrect recognition | High | Confidence handling and confirmation |
| Incorrect context ranking | High | Soft reranking and comparative testing |
| Misleading Coach feedback | High | Human validation |
| Visual similarity differs from meaning | High | Candidate references |
| Adaptive recommendation bias | Medium | Tracking checks and manual choices |
| Valid contribution incorrectly flagged | High | Human override |
| Browser inference incompatibility | High | Early export testing |
| Dataset privacy issues | High | Consent and controlled storage |
| Unverified media | High | Publication validation |
| Scope expansion | High | Phase-based delivery |
| Generic UI | Medium | Figma Make and visual audits |
| External API dependency | Medium | Fallback modes |
| Realtime authorization failure | High | RLS and integration tests |
| Unsupported national coverage claims | High | Model coverage documentation |

---

# 32. DEVELOPMENT TEAM STRUCTURE

Proposed five-member team.

## Developer 1 — AI and Dataset

- Dataset audit.
- Data collection.
- Label mapping.
- MediaPipe.
- GRU.
- Evaluation.
- Model export.

## Developer 2 — Frontend and Design

- Figma Make.
- Design system.
- Responsive frontend.
- Accessibility.
- Visual fidelity.

## Developer 3 — Data Structures and Core Logic

- Stack.
- Queue.
- Linked List.
- Tree.
- Recursion.
- Graph.
- Sentence Builder.
- Context ranking.
- Complexity analysis.

## Developer 4 — Backend and Database

- Supabase.
- Database migrations.
- Authentication.
- RLS.
- Conversation rooms.
- Realtime.
- Storage.

## Developer 5 — AI Integration and Quality Assurance

- Browser inference.
- Camera and microphone.
- Lens.
- Coach similarity.
- Quality Assistant.
- Integration testing.
- Deployment.

Pembagian dapat disesuaikan berdasarkan jumlah dan kompetensi anggota tim.

---

# 33. DEVELOPMENT ROADMAP

## Week 1 — Research and Feasibility

- Finalize requirements.
- Complete design direction.
- Audit available BISINDO datasets.
- Verify labels and licenses.
- Train initial model.
- Verify browser inference.
- Establish repository.

## Week 2 — Core Recognition and Frontend

- Implement design system.
- Develop Live Translator.
- Expand supported vocabulary.
- Evaluate unseen signers.
- Configure authentication.

## Week 3 — Communication and Data Structures

- Sentence Builder.
- Stack.
- Linked List.
- Context Graph.
- Queue.
- Speech and text communication.
- Conversation Room.

## Week 4 — Academic Core MVP

- Basic Dictionary.
- Tree and Recursion.
- Lens top-k search if feasible.
- Integration testing.
- Deployment.
- Complexity documentation.
- Academic preparation.

## Week 5–6 — Expanded Features

- Coach baseline.
- DTW experiments.
- Adaptive Learning.
- Contribution workflow.
- Quality Assistant.
- Validator interface.

## Additional Iterations

- Human validation of Coach feedback.
- Expanded vocabulary.
- Expanded regional representation.
- Cross-dataset evaluation.
- Embedding search.
- Broader user testing.

Jadwal merupakan estimasi dengan asumsi parallel development dan akses terhadap dataset yang dapat digunakan.

---

# 34. PROJECT DIRECTORY

```text
Signova/
├── web/
│   ├── public/
│   │   ├── models/
│   │   └── assets/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── communicate/
│   │   │   ├── coach/
│   │   │   ├── lens/
│   │   │   ├── community/
│   │   │   ├── validator/
│   │   │   └── admin/
│   │   ├── structures/
│   │   │   ├── stack.ts
│   │   │   ├── queue.ts
│   │   │   ├── linked-list.ts
│   │   │   ├── tree.ts
│   │   │   └── graph.ts
│   │   ├── algorithms/
│   │   │   ├── recursive-traversal.ts
│   │   │   ├── context-ranking.ts
│   │   │   ├── dynamic-time-warping.ts
│   │   │   ├── cosine-similarity.ts
│   │   │   └── spaced-repetition.ts
│   │   ├── ai/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── lib/
│   │   └── types/
│   └── tests/
├── ai/
│   ├── dataset/
│   │   ├── raw/
│   │   ├── processed/
│   │   └── metadata/
│   ├── scripts/
│   │   ├── collect_data.py
│   │   ├── inspect_dataset.py
│   │   ├── harmonize_labels.py
│   │   ├── extract_landmarks.py
│   │   ├── preprocess_data.py
│   │   ├── train_model.py
│   │   ├── evaluate_model.py
│   │   ├── test_camera.py
│   │   ├── export_model.py
│   │   ├── evaluate_similarity.py
│   │   └── inspect_video_quality.py
│   ├── models/
│   ├── notebooks/
│   ├── tests/
│   └── requirements.txt
├── supabase/
│   ├── migrations/
│   ├── functions/
│   └── seed.sql
├── design/
├── docs/
│   ├── PRD.md
│   ├── architecture.md
│   ├── implementation-plan.md
│   ├── database-design.md
│   ├── data-structures.md
│   ├── dataset-documentation.md
│   ├── model-evaluation.md
│   ├── testing.md
│   └── progress.md
├── .env.example
├── .gitignore
└── README.md
```

Private recordings, sensitive credentials, dan restricted datasets tidak boleh dipublikasikan ke GitHub.

---

# 35. ACADEMIC RESEARCH PLAN

## 35.1 Proposed Research Title

**Signova: Implementasi Context-Aware Hand Landmark Tracking dan Gated Recurrent Unit pada Sistem Komunikasi dan Pencarian Kosakata BISINDO Berbasis Web.**

## 35.2 Primary Research Questions

1. Bagaimana implementasi MediaPipe dan GRU dalam pengenalan kosakata BISINDO?
2. Bagaimana performa model terhadap signer baru?
3. Bagaimana pengaruh Context Graph terhadap pengenalan?
4. Bagaimana pengaruh confidence handling terhadap kesalahan penerimaan prediksi?
5. Bagaimana performa pencarian kosakata melalui top-k visual recognition?
6. Bagaimana struktur data diterapkan dalam fungsi aplikasi?
7. Bagaimana usability Signova berdasarkan evaluasi pengguna?

## 35.3 Optional Expanded Research Questions

- Bagaimana performa model terhadap variasi BISINDO dari sumber berbeda?
- Bagaimana efektivitas DTW dalam membandingkan gerakan latihan?
- Bagaimana kesesuaian feedback Coach dengan penilaian manusia?
- Bagaimana manfaat pembelajaran adaptif?
- Bagaimana kualitas pemeriksaan teknis kontribusi video?

## 35.4 Research Method

Research and Development dengan evaluasi eksperimen kuantitatif dan usability testing.

## 35.5 Proposed Contribution

- Context-aware recognition using Graph.
- Confidence-aware assisted communication.
- Browser-based BISINDO recognition.
- Visual dictionary candidate retrieval.
- Explicit data structure integration.
- Signer-independent evaluation.
- Transparent sign variant and dataset coverage representation.

Research novelty harus didukung literature review.

Expanded features tidak harus dijadikan kontribusi penelitian terpisah dalam artikel yang sama.

---

# 36. PROJECT DELIVERABLES

## 36.1 Product

- Responsive website.
- Trained BISINDO model.
- Landmark processing pipeline.
- Communication system.
- BISINDO dictionary.
- Visual search where feasible.
- Multi-user database.

## 36.2 Expanded Product

- Coach.
- Adaptive learning.
- Community contribution.
- Quality Assistant.
- Validator workspace.

## 36.3 Design

- Figma Make prototype.
- Design system.
- Desktop layouts.
- Responsive layouts.
- Interaction states.
- Design handoff.

## 36.4 Academic

- GitHub repository.
- README.
- Source code documentation.
- Data structure implementations.
- Time and space complexity analysis.
- Database documentation.
- Dataset documentation.
- Model evaluation report.
- Testing report.
- YouTube demonstration.
- Scientific article PDF.
- Article submission proof.
- Presentation material.

Ketentuan jurnal dan pengumpulan mengikuti instruksi resmi dosen.

---

# 37. DEFINITION OF DONE

## 37.1 Academic Core MVP

Academic Core MVP selesai apabila:

- Website runs successfully.
- Camera works.
- Trained model recognizes supported vocabulary.
- Signer-independent evaluation is documented.
- User can confirm and correct predictions.
- Communication outputs function.
- Context Graph works.
- Sentence Builder works.
- Conversation Room supports multiple users.
- Basic BISINDO dictionary is available.
- All mandatory data structures are implemented and tested.
- Multi-user database is functional.
- Privacy and access control are implemented.
- Supported vocabulary and model coverage are documented.
- Regional limitations are disclosed.
- Required academic deliverables are available.

Visual Dictionary Search disertakan apabila shared model dan referensi memenuhi kebutuhan feasibility.

## 37.2 Expanded Product MVP

Selain seluruh persyaratan Academic Core MVP:

- Coach provides appropriately validated feedback.
- Adaptive learning recommendations work.
- Visual dictionary search is functional.
- Contributions can be submitted.
- Technical quality reports are available.
- Human validation workflow is functional.
- Model and dataset versions are managed.
- Expanded features have relevant tests.
- Verified sign variants can be managed without geographic restrictions.

---

# 38. FUTURE DEVELOPMENT

- Continuous BISINDO recognition.
- Automatic sign segmentation.
- Broader vocabulary coverage.
- Broader multi-regional datasets.
- Cross-regional recognition research.
- Multimodal sign language translation.
- Advanced similarity models.
- Mobile application.
- Additional language support.
- Public service integration.
- Educational institution integration.
- Community partnerships.
- Advanced personalized learning.

---

# 39. CONCLUSION

Signova is an AI-powered sign language communication, discovery, and learning platform designed to support more inclusive interactions.

The platform focuses on BISINDO in general and is intended for users throughout Indonesia without prioritizing a specific city or region.

Through Communicate, Coach, Lens, and Community, Signova integrates recognition, communication, learning, visual search, contribution, and human validation.

The system respects linguistic diversity, prioritizes responsible artificial intelligence, user confirmation, accessibility, privacy, and transparent limitations.

Development begins with a feasible academic core before expanding into a comprehensive product ecosystem.

The shared AI architecture allows multiple product features to reuse existing landmark processing, model inference, similarity algorithms, and structured vocabulary data.

All claims regarding AI accuracy, vocabulary coverage, regional support, educational effectiveness, and dataset quality must be supported by actual validation.

Signova does not claim to recognize every BISINDO variation. Its capabilities expand gradually through verified datasets, community contributions, model evaluation, and responsible development.

---

**SIGNOVA**

*A New Way to Connect.*

**Product Requirements Document — Version 1.2**

**End of Document**
