-- Signova v1.2 Seed Data (Zero em dashes, multi-regional general BISINDO baseline)

-- 1. Regions
insert into public.regions (id, name, province, description) values
  ('reg-umum', 'Umum (Lintas Wilayah)', 'Nasional', 'Variasi yang umum digunakan lintas wilayah di Indonesia.'),
  ('reg-dki', 'DKI Jakarta', 'DKI Jakarta', 'Dokumentasi variasi BISINDO dari komunitas wilayah DKI Jakarta.'),
  ('reg-diy', 'DI Yogyakarta', 'DI Yogyakarta', 'Dokumentasi variasi BISINDO dari komunitas wilayah DI Yogyakarta.'),
  ('reg-jabar', 'Jawa Barat', 'Jawa Barat', 'Dokumentasi variasi BISINDO dari komunitas wilayah Jawa Barat.'),
  ('reg-jatim', 'Jawa Timur', 'Jawa Timur', 'Dokumentasi variasi BISINDO dari komunitas wilayah Jawa Timur.'),
  ('reg-sulsel', 'Sulawesi Selatan', 'Sulawesi Selatan', 'Dokumentasi variasi BISINDO dari komunitas wilayah Sulawesi Selatan.'),
  ('reg-unknown', 'Wilayah Belum Tercatat', null, 'Metadata wilayah spesifik belum tersedia dalam sumber arsip.')
on conflict (id) do update set name = excluded.name, province = excluded.province, description = excluded.description;

-- 2. Categories (Tree structure)
insert into public.categories (id, parent_id, name, description, order_index) values
  ('sapaan-interaksi', null, 'Sapaan & Interaksi Dasar', 'Ungkapan pembuka dan kesantunan dasar.', 1),
  ('salam', 'sapaan-interaksi', 'Salam & Perkenalan', 'Sapaan waktu dan pembuka percakapan.', 2),
  ('sopan-santun', 'sapaan-interaksi', 'Ungkapan Sopan Santun', 'Terima kasih, maaf, dan permohonan.', 3),
  ('percakapan-inti', null, 'Kata Ganti & Kebutuhan', 'Kata ganti, keinginan, dan kata tanya.', 4),
  ('pronomina', 'percakapan-inti', 'Kata Ganti Orang', 'Rujukan diri dan lawan bicara.', 5),
  ('keinginan', 'percakapan-inti', 'Keinginan & Tindakan', 'Menyatakan maksud dan kebutuhan.', 6),
  ('pertanyaan', 'percakapan-inti', 'Kata Tanya', 'Pertanyaan lokasi, waktu, dan jumlah.', 7),
  ('pelayanan-publik', null, 'Pelayanan & Ruang Publik', 'Kosakata layanan masyarakat.', 8),
  ('kesehatan-medis', 'pelayanan-publik', 'Layanan Kesehatan', 'Komunikasi dasar di fasilitas kesehatan.', 9),
  ('administrasi-loket', 'pelayanan-publik', 'Administrasi & Pendaftaran', 'Loket pendaftaran dan antrean layanan.', 10),
  ('transportasi-arah', 'pelayanan-publik', 'Transportasi & Arah', 'Navigasi perjalanan dan tiket.', 11),
  ('pendidikan-belajar', null, 'Pendidikan & Pembelajaran', 'Kosakata ruang kelas dan belajar.', 12),
  ('aktivitas-belajar', 'pendidikan-belajar', 'Aktivitas Kelas', 'Aktivitas belajar dan pengulangan materi.', 13)
on conflict (id) do update set parent_id = excluded.parent_id, name = excluded.name, description = excluded.description, order_index = excluded.order_index;

-- 3. Contexts
insert into public.contexts (id, name, description, order_index) values
  ('umum', 'Percakapan Umum', 'Sapaan, perkenalan, dan interaksi harian', 1),
  ('pendidikan', 'Pendidikan', 'Kelas, diskusi materi, dan kegiatan belajar', 2),
  ('administrasi', 'Administrasi & Pelayanan Publik', 'Loket pendaftaran, dokumen, dan antrean', 3),
  ('kesehatan', 'Kesehatan', 'Konsultasi medis dasar, keluhan, dan apotek', 4),
  ('transportasi', 'Transportasi', 'Stasiun, halte, tiket, dan petunjuk arah', 5),
  ('perbelanjaan', 'Perbelanjaan', 'Transaksi, harga, dan kebutuhan barang', 6)
on conflict (id) do update set name = excluded.name, description = excluded.description, order_index = excluded.order_index;

-- 4. Vocabulary
insert into public.vocabulary (
  id, gloss, label, description, usage_notes, category_id, region_id,
  source_attribution, validation_status, duration_sec, movement_phases, motion_parameters
) values
  (
    'voc-terima-kasih', 'TERIMA KASIH', 'Terima Kasih',
    'Ungkapan apresiasi atau rasa syukur setelah menerima bantuan, informasi, atau pelayanan.',
    'Dapat disertai ekspresi wajah ramah dan anggukan ringan untuk menekankan ketulusan.',
    'sopan-santun', 'reg-umum',
    'Korpus Referensi Terbuka BISINDO - Dokumentasi Tim Linguistik Komunitas',
    'Terverifikasi Manusia', 2.4,
    '["Posisi awal jari di dekat bibir/dagu","Gerakan membuka ke arah depan lawan bicara","Posisi akhir telapak terbuka tenang"]'::jsonb,
    '{"handshape":"Telapak tangan terbuka rapat, jari-jari lurus menyatu.","position":"Dimulai di depan dagu atau bibir bagian bawah.","orientation":"Telapak menghadap ke arah wajah penutur pada awal gerakan.","direction":"Bergerak melengkung lembut ke depan menuju lawan bicara.","sequence":"Satu gerakan mengalir dari dagu ke arah depan dada atas.","bodyRelative":"Setinggi wajah bawah hingga ruang depan dada atas."}'::jsonb
  ),
  (
    'voc-saya', 'SAYA', 'Saya',
    'Kata ganti orang pertama tunggal untuk merujuk pada diri sendiri dalam percakapan.',
    'Pastikan gerakan menunjuk ke tengah dada dilakukan dengan jelas namun rileks.',
    'pronomina', 'reg-umum',
    'Korpus Referensi Terbuka BISINDO - Seri Kosakata Dasar',
    'Terverifikasi Manusia', 1.8,
    '["Angkat tangan dominan ke depan dada","Sentuh atau arahkan telunjuk ke tengah dada","Tahan singkat"]'::jsonb,
    '{"handshape":"Jari telunjuk terbuka atau telapak menyentuh dada secara ringan.","position":"Tepat di bagian tengah dada.","orientation":"Mengarah ke tubuh penutur.","direction":"Mengarah masuk secara lembut ke tengah dada.","sequence":"Gerakan tunggal langsung menuju titik dada.","bodyRelative":"Sentral pada area sternum atau dada tengah."}'::jsonb
  ),
  (
    'voc-ingin', 'INGIN', 'Ingin / Mau',
    'Menyatakan maksud, kehendak, atau keinginan melakukan maupun meminta sesuatu.',
    'Sering dirangkaikan sebelum kata kerja seperti BELAJAR, TANYA, atau BANTUAN.',
    'keinginan', 'reg-umum',
    'Dokumentasi Pembelajaran Dasar BISINDO Nasional',
    'Terverifikasi Manusia', 2.1,
    '["Posisi tangan di area dada atau leher bawah","Gerakan menarik ringan sesuai variasi","Transisi ke kata kerja berikutnya"]'::jsonb,
    '{"handshape":"Jari-jari sedikit melengkung terbuka atau menyentuh area dada atas.","position":"Ruang depan dada bagian atas.","orientation":"Telapak menghadap ke arah tubuh.","direction":"Tarik perlahan mendekati tubuh.","sequence":"Satu tarikan pendek yang tegas.","bodyRelative":"Ruang netral di depan dada."}'::jsonb
  ),
  (
    'voc-belajar', 'BELAJAR', 'Belajar',
    'Aktivitas memahami pengetahuan baru, berlatih bahasa isyarat, atau mengikuti materi.',
    'Perhatikan transisi posisi tangan dari telapak terbuka di bawah menuju arah dahi.',
    'aktivitas-belajar', 'reg-umum',
    'Modul Literasi Visual BISINDO - Seri Pendidikan',
    'Terverifikasi Manusia', 2.6,
    '["Tangan non-dominan terbuka sebagai alas atau buku","Tangan dominan mengambil informasi dari telapak","Arahkan menuju pelipis atau dahi"]'::jsonb,
    '{"handshape":"Tangan non-dominan rata terbuka; tangan dominan menguncup ringan saat bergerak ke atas.","position":"Dari ruang depan perut atas menuju dahi.","orientation":"Telapak non-dominan menghadap atas; tangan dominan menghadap bawah lalu ke dahi.","direction":"Vertikal diagonal dari telapak bawah ke arah kepala.","sequence":"Ambil dari telapak terbuka kemudian sentuh ringan dekat dahi.","bodyRelative":"Antara ruang dada bawah hingga area dahi."}'::jsonb
  ),
  (
    'voc-halo', 'HALO', 'Halo / Hai',
    'Sapaan pembuka untuk memulai percakapan atau menarik perhatian lawan bicara secara sopan.',
    'Gunakan kontak mata yang wajar sebelum memulai kalimat utama.',
    'salam', 'reg-umum',
    'Korpus Referensi Terbuka BISINDO',
    'Terverifikasi Manusia', 1.9,
    '["Angkat telapak tangan setinggi bahu atau pelipis","Ayunkan pendek ke samping luar","Turunkan kembali ke posisi netral"]'::jsonb,
    '{"handshape":"Telapak tangan terbuka dengan jari-jari rileks.","position":"Di samping wajah atau sedikit di atas bahu.","orientation":"Telapak menghadap ke arah lawan bicara.","direction":"Gerakan ayun pendek ke samping kanan-kiri atau dari pelipis ke luar.","sequence":"Satu hingga dua ayunan ringan.","bodyRelative":"Sisi kanan atau kiri kepala setinggi pelipis."}'::jsonb
  ),
  (
    'voc-selamat-pagi', 'SELAMAT PAGI', 'Selamat Pagi',
    'Sapaan waktu pada pagi hari dalam konteks keseharian, sekolah, maupun layanan publik.',
    'Terdiri dari rangkaian komponen isyarat SELAMAT diikuti PAGI secara berkesinambungan.',
    'salam', 'reg-umum',
    'Dokumentasi Komunitas Tuli Lintas Daerah',
    'Terverifikasi Manusia', 3.0,
    '["Isyarat komponen pertama (SELAMAT)","Transisi halus di ruang dada","Isyarat komponen kedua (PAGI atau matahari terbit)"]'::jsonb,
    '{"handshape":"Kombinasi dua tahap bentuk tangan berurutan.","position":"Ruang depan dada.","orientation":"Menyesuaikan transisi dari sapaan ke gerakan naik.","direction":"Mengalir naik melambangkan terbitnya pagi.","sequence":"Dua segmen gerakan berurutan.","bodyRelative":"Ruang tengah di depan dada."}'::jsonb
  ),
  (
    'voc-bantuan', 'BANTUAN', 'Bantuan / Tolong',
    'Memohon dukungan, pertolongan, atau pendampingan informasi di ruang layanan maupun darurat.',
    'Arah gerakan dapat disesuaikan (menuju diri sendiri untuk bantu saya atau menuju lawan bicara untuk saya bantu Anda).',
    'administrasi-loket', 'reg-umum',
    'Seri Aksesibilitas Pelayanan Publik BISINDO',
    'Terverifikasi Manusia', 2.3,
    '["Satu tangan mengepal dengan ibu jari ke atas di atas telapak tangan lainnya","Angkat kedua tangan bersama sedikit ke atas atau arah tujuan"]'::jsonb,
    '{"handshape":"Tangan atas mengepal dengan ibu jari tegak; tangan bawah terbuka menopang.","position":"Di depan dada bawah.","orientation":"Telapak penopang menghadap ke atas.","direction":"Diangkat perlahan bersama-sama.","sequence":"Tumpu lalu angkat secara mantap.","bodyRelative":"Ruang netral depan tubuh."}'::jsonb
  ),
  (
    'voc-perlu', 'PERLU', 'Perlu / Butuh',
    'Menjelaskan kebutuhan spesifik terhadap layanan, dokumen, atau tindakan medis.',
    'Sangat berguna pada konteks loket layanan publik dan fasilitas kesehatan.',
    'keinginan', 'reg-umum',
    'Seri Aksesibilitas Pelayanan Publik BISINDO',
    'Terverifikasi Manusia', 2.0,
    '["Bentuk jari telunjuk melengkung ringan","Gerakkan turun pendek secara tegas di ruang depan"]'::jsonb,
    '{"handshape":"Telunjuk sedikit menekuk di depan ruang dada.","position":"Ruang depan bahu atau dada dominan.","orientation":"Sisi tangan menghadap ke depan.","direction":"Gerakan pendek ke bawah dua kali ringan.","sequence":"Gerakan ritmis singkat.","bodyRelative":"Depan dada sisi dominan."}'::jsonb
  ),
  (
    'voc-dokter', 'DOKTER', 'Dokter',
    'Merujuk pada tenaga medis pemeriksa di rumah sakit, puskesmas, atau klinik.',
    'Pastikan sentuhan pada bagian dalam pergelangan tangan terlihat jelas oleh kamera.',
    'kesehatan-medis', 'reg-umum',
    'Glosarium Komunikasi Kesehatan Inklusif',
    'Terverifikasi Manusia', 2.4,
    '["Posisikan pergelangan tangan non-dominan menghadap atas","Sentuhkan dua jari tangan dominan seperti memeriksa denyut nadi"]'::jsonb,
    '{"handshape":"Telunjuk dan jari tengah rapat menyentuh nadi pergelangan.","position":"Pergelangan tangan non-dominan di depan dada.","orientation":"Pergelangan menghadap agak ke atas.","direction":"Ketukan lembut dua kali pada titik nadi.","sequence":"Posisikan lengan lalu sentuh titik pergelangan.","bodyRelative":"Depan dada bawah."}'::jsonb
  ),
  (
    'voc-pendaftaran', 'PENDAFTARAN', 'Pendaftaran / Registrasi',
    'Merujuk pada loket administrasi, pengisian formulir awal, atau pencatatan antrean.',
    'Variasi isyarat dapat berbeda antar daerah; sertakan teks konfirmasi bila di loket baru.',
    'administrasi-loket', 'reg-dki',
    'Kontribusi Petugas & Komunitas Layanan Publik',
    'Terverifikasi Manusia', 2.7,
    '["Telapak non-dominan terbuka miring seperti lembar kertas","Tangan dominan menempel atau mencatat berurutan pada telapak"]'::jsonb,
    '{"handshape":"Telapak rata sebagai bidang dokumen dan jari mencatat.","position":"Di depan dada tengah.","orientation":"Bidang telapak menghadap serong ke penutur.","direction":"Menyentuh bagian atas lalu bawah telapak.","sequence":"Dua ketukan pencatatan terstruktur.","bodyRelative":"Ruang depan dada."}'::jsonb
  ),
  (
    'voc-dimana', 'DIMANA', 'Di Mana',
    'Kata tanya untuk menanyakan lokasi ruangan, loket, stasiun, atau alamat.',
    'Ekspresi alis sedikit terangkat merupakan bagian penting tata bahasa visual BISINDO.',
    'pertanyaan', 'reg-umum',
    'Korpus Referensi Terbuka BISINDO',
    'Terverifikasi Manusia', 2.0,
    '["Kedua telapak tangan terbuka menghadap atas di samping depan tubuh","Gerakkan ringan ke kanan-kiri disertai ekspresi tanya"]'::jsonb,
    '{"handshape":"Kedua telapak terbuka menghadap ke atas.","position":"Setinggi siku di depan sisi tubuh.","orientation":"Telapak menghadap ke atas.","direction":"Goyangan horizontal pendek.","sequence":"Gerakan simultan dengan ekspresi non-manual tanya.","bodyRelative":"Kanan dan kiri depan pinggang atas."}'::jsonb
  ),
  (
    'voc-maaf', 'MAAF', 'Maaf / Permisi',
    'Digunakan untuk meminta maaf, menyela pembicaraan dengan sopan, atau meminta pengulangan.',
    'Padukan dengan anggukan sopan.',
    'sopan-santun', 'reg-umum',
    'Korpus Referensi Terbuka BISINDO',
    'Terverifikasi Manusia', 2.1,
    '["Kepalkan tangan atau telapak di dada sesuai variasi","Gerakan melingkar lembut di dada atau katup tangan"]'::jsonb,
    '{"handshape":"Telapak menyatu atau tangan di dada.","position":"Tepat di depan dada.","orientation":"Menghadap ke dalam atau menyatu vertikal.","direction":"Melingkar perlahan atau anggukan tangan.","sequence":"Gerakan halus berulang dua kali.","bodyRelative":"Tengah dada."}'::jsonb
  ),
  (
    'voc-ulang', 'ULANG', 'Ulangi / Sekali Lagi',
    'Meminta lawan bicara mengulangi isyarat atau penjelasan sebelumnya.',
    'Sangat membantu saat belajar maupun ketika pencahayaan atau koneksi kurang jelas.',
    'aktivitas-belajar', 'reg-umum',
    'Modul Literasi Visual BISINDO',
    'Terverifikasi Manusia', 2.2,
    '["Tangan dominan melengkung terbuka","Ayunkan memutar balik menuju telapak tangan non-dominan"]'::jsonb,
    '{"handshape":"Jari-jari rapat sedikit melengkung.","position":"Ruang depan dada.","orientation":"Melengkung dari luar masuk ke telapak.","direction":"Melengkung memutar ke dalam.","sequence":"Satu lengkungan tegas berakhir di telapak penopang.","bodyRelative":"Depan dada tengah."}'::jsonb
  ),
  (
    'voc-tiket', 'TIKET', 'Tiket / Karcis',
    'Merujuk pada tiket perjalanan kereta, bus, atau nomor bukti masuk layanan.',
    'Asal wilayah spesifik pada entri arsip ini belum tercatat lengkap.',
    'transportasi-arah', 'reg-unknown',
    'Arsip Komunitas Transportasi Inklusif (Metadata Wilayah Belum Lengkap)',
    'Sumber Belum Lengkap', 2.0,
    '["Bentuk persegi kecil atau jepitan kartu","Ketuk atau lubangi tepi telapak seperti pemeriksaan tiket"]'::jsonb,
    '{"handshape":"Telunjuk dan jari tengah menjepit tepi telapak tangan lain.","position":"Depan dada.","orientation":"Saling berhadapan tegak.","direction":"Jepitan singkat satu kali.","sequence":"Posisikan bidang kartu lalu jepit.","bodyRelative":"Depan dada tengah."}'::jsonb
  )
on conflict (id) do update set
  gloss = excluded.gloss,
  label = excluded.label,
  description = excluded.description,
  usage_notes = excluded.usage_notes,
  category_id = excluded.category_id,
  region_id = excluded.region_id,
  source_attribution = excluded.source_attribution,
  validation_status = excluded.validation_status,
  duration_sec = excluded.duration_sec,
  movement_phases = excluded.movement_phases,
  motion_parameters = excluded.motion_parameters;

-- 5. Sign Variants
insert into public.sign_variants (
  id, vocabulary_id, label, region_id, regional_metadata_status, duration_sec, usage_notes, source_information, validation_status
) values
  ('var-tk-1', 'voc-terima-kasih', 'Variasi Satu Tangan (Umum)', 'reg-umum', 'Tercatat', 2.4, 'Digunakan secara luas dalam percakapan sehari-hari maupun formal.', 'Arsip Dokumentasi Komunitas Tuli Indonesia', 'Terverifikasi Manusia'),
  ('var-tk-2', 'voc-terima-kasih', 'Variasi Dua Tangan (Formal)', 'reg-diy', 'Tercatat', 2.8, 'Kedua tangan bergerak serempak untuk penekanan rasa hormat yang lebih kuat.', 'Kontribusi Komunitas Tervalidasi', 'Terverifikasi Manusia'),
  ('var-saya-1', 'voc-saya', 'Telunjuk ke Dada', 'reg-umum', 'Tercatat', 1.8, 'Bentuk rujukan diri paling umum dalam percakapan.', 'Korpus Referensi Terbuka BISINDO', 'Terverifikasi Manusia'),
  ('var-ingin-1', 'voc-ingin', 'Variasi Percakapan Umum', 'reg-dki', 'Tercatat', 2.1, 'Variasi yang umum dijumpai di wilayah perkotaan lintas daerah.', 'Dokumentasi Komunitas Tuli', 'Terverifikasi Manusia'),
  ('var-belajar-1', 'voc-belajar', 'Variasi Standar Pembelajaran', 'reg-umum', 'Tercatat', 2.6, 'Metafora visual menyerap ilmu dari bacaan ke pikiran.', 'Modul Literasi Visual BISINDO', 'Terverifikasi Manusia'),
  ('var-sp-jabar', 'voc-selamat-pagi', 'Variasi Jawa Barat', 'reg-jabar', 'Tercatat', 2.9, 'Perbedaan ringan pada posisi lengan bawah saat membentuk isyarat PAGI.', 'Kontribusi Komunitas Bandung', 'Terverifikasi Manusia'),
  ('var-daftar-jatim', 'voc-pendaftaran', 'Variasi Jawa Timur', 'reg-jatim', 'Tercatat', 2.5, 'Sedang dalam antrean peninjauan validator bahasa.', 'Kontribusi Komunitas Jawa Timur', 'Menunggu Validasi')
on conflict (id) do update set
  label = excluded.label,
  region_id = excluded.region_id,
  duration_sec = excluded.duration_sec,
  usage_notes = excluded.usage_notes,
  source_information = excluded.source_information,
  validation_status = excluded.validation_status;

-- 6. Vocabulary Relations
insert into public.vocabulary_relations (source_vocabulary_id, target_vocabulary_id, relation_type, relevance_weight) values
  ('voc-terima-kasih', 'voc-maaf', 'related', 0.80),
  ('voc-saya', 'voc-ingin', 'sequence', 0.90),
  ('voc-saya', 'voc-belajar', 'related', 0.85),
  ('voc-saya', 'voc-perlu', 'sequence', 0.90),
  ('voc-ingin', 'voc-belajar', 'sequence', 0.92),
  ('voc-belajar', 'voc-ulang', 'related', 0.85),
  ('voc-halo', 'voc-selamat-pagi', 'related', 0.88),
  ('voc-bantuan', 'voc-perlu', 'related', 0.86),
  ('voc-bantuan', 'voc-dokter', 'context', 0.82),
  ('voc-pendaftaran', 'voc-dimana', 'context', 0.84)
on conflict (source_vocabulary_id, target_vocabulary_id) do nothing;

-- 7. Context Vocabulary Relations
insert into public.context_vocabulary_relations (context_id, vocabulary_id, relevance_weight) values
  ('umum', 'voc-terima-kasih', 0.08),
  ('umum', 'voc-halo', 0.08),
  ('umum', 'voc-saya', 0.06),
  ('pendidikan', 'voc-belajar', 0.12),
  ('pendidikan', 'voc-ulang', 0.10),
  ('pendidikan', 'voc-ingin', 0.07),
  ('administrasi', 'voc-pendaftaran', 0.13),
  ('administrasi', 'voc-bantuan', 0.10),
  ('administrasi', 'voc-dimana', 0.08),
  ('kesehatan', 'voc-dokter', 0.14),
  ('kesehatan', 'voc-bantuan', 0.10),
  ('kesehatan', 'voc-perlu', 0.09),
  ('transportasi', 'voc-tiket', 0.14),
  ('transportasi', 'voc-dimana', 0.10),
  ('perbelanjaan', 'voc-perlu', 0.09),
  ('perbelanjaan', 'voc-terima-kasih', 0.08)
on conflict (context_id, vocabulary_id) do update set relevance_weight = excluded.relevance_weight;

-- 8. Lessons & Lesson Vocabulary
insert into public.lessons (id, category_id, title, description, difficulty, estimated_minutes, order_index, vocabulary_ids, regional_note) values
  (
    'les-sapaan-dasar', 'sapaan-interaksi',
    'Sapaan & Kesantunan Sehari-hari',
    'Menguasai sapaan pembuka, ucapan terima kasih, dan permohonan maaf dengan orientasi tangan serta ekspresi non-manual yang tepat.',
    'Dasar', 10, 1,
    '["voc-halo","voc-selamat-pagi","voc-terima-kasih","voc-maaf"]'::jsonb,
    'Menyertakan referensi umum lintas wilayah serta contoh variasi Jawa Barat dan DI Yogyakarta sebagai wawasan opsional.'
  ),
  (
    'les-kalimat-keinginan', 'percakapan-inti',
    'Menyatakan Keinginan & Aktivitas Belajar',
    'Merangkai kosakata rujukan diri, keinginan, dan aktivitas belajar untuk membentuk kalimat sederhana yang jelas.',
    'Dasar', 12, 2,
    '["voc-saya","voc-ingin","voc-belajar","voc-ulang"]'::jsonb,
    'Fokus pada keterbacaan transisi antar isyarat terisolasi.'
  ),
  (
    'les-layanan-publik', 'pelayanan-publik',
    'Komunikasi di Loket Layanan & Kesehatan',
    'Memahami dan mempraktikkan kosakata kunci saat menanyakan ruang pendaftaran, meminta bantuan, atau merujuk tenaga medis.',
    'Menengah', 15, 3,
    '["voc-perlu","voc-bantuan","voc-pendaftaran","voc-dokter","voc-dimana"]'::jsonb,
    'Menampilkan catatan variasi daerah agar petugas layanan memahami keragaman penutur BISINDO.'
  ),
  (
    'les-transportasi', 'transportasi-arah',
    'Navigasi Ruang Publik & Transportasi',
    'Berlatih menanyakan arah loket dan tiket perjalanan secara ringkas di lingkungan ramai.',
    'Terapan', 10, 4,
    '["voc-dimana","voc-tiket","voc-bantuan","voc-terima-kasih"]'::jsonb,
    'Beberapa kosakata transportasi memiliki variasi lokal yang terus didokumentasikan bersama komunitas.'
  )
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  difficulty = excluded.difficulty,
  estimated_minutes = excluded.estimated_minutes,
  vocabulary_ids = excluded.vocabulary_ids,
  regional_note = excluded.regional_note;

insert into public.lesson_vocabulary (lesson_id, sign_variant_id, order_index) values
  ('les-sapaan-dasar', 'var-tk-1', 1),
  ('les-sapaan-dasar', 'var-sp-jabar', 2),
  ('les-kalimat-keinginan', 'var-saya-1', 1),
  ('les-kalimat-keinginan', 'var-ingin-1', 2),
  ('les-kalimat-keinginan', 'var-belajar-1', 3)
on conflict (lesson_id, sign_variant_id) do nothing;

-- 9. Dataset Sources & Honest Model Status Settings
insert into public.dataset_sources (id, name, source_url, license_information, regional_coverage, usage_conditions, verification_status) values
  (
    'src-korpus-terbuka',
    'Korpus Referensi Terbuka BISINDO',
    null,
    'Lisensi Pendidikan & Aksesibilitas Terbuka',
    'Lintas Wilayah Indonesia',
    'Hanya untuk penelitian, pendidikan, dan teknologi asistif dengan atribusi sumber.',
    'Terverifikasi'
  ),
  (
    'src-kontribusi-komunitas',
    'Kontribusi Komunitas Signova (Dengan Persetujuan Terpisah)',
    null,
    'Persetujuan Publikasi & Pelatihan Independen',
    'Multi-Wilayah (Opsional)',
    'Sampel pelatihan hanya dipakai bila persetujuan training diberikan secara eksplisit.',
    'Terverifikasi'
  )
on conflict (id) do update set
  license_information = excluded.license_information,
  regional_coverage = excluded.regional_coverage,
  usage_conditions = excluded.usage_conditions;

insert into public.application_settings (key, value) values
  ('active_model_status', '{"status":"not_loaded","note":"Belum ada artefak model TensorFlow.js terlatih yang dipublikasikan. Pengenalan langsung menampilkan status jujur atau Mode Demonstrasi Terlabeli."}'::jsonb)
on conflict (key) do update set value = excluded.value, updated_at = now();
