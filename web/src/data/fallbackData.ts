import { ContextRecognitionGraph } from '@/structures/graph';
import type { CategoryTreeNode } from '@/structures/tree';
import type {
  CoachLesson,
  ContextOption,
  DatasetSourceEntry,
  VocabularyEntry,
} from '@/types/signova';

export const CONTEXT_OPTIONS: ContextOption[] = [
  { id: 'umum', label: 'Percakapan Umum', description: 'Sapaan, perkenalan, dan interaksi harian' },
  { id: 'pendidikan', label: 'Pendidikan', description: 'Kelas, diskusi materi, dan kegiatan belajar' },
  {
    id: 'administrasi',
    label: 'Administrasi & Pelayanan Publik',
    description: 'Loket pendaftaran, dokumen, dan antrean',
  },
  { id: 'kesehatan', label: 'Kesehatan', description: 'Konsultasi medis dasar, keluhan, dan apotek' },
  { id: 'transportasi', label: 'Transportasi', description: 'Stasiun, halte, tiket, dan petunjuk arah' },
  { id: 'perbelanjaan', label: 'Perbelanjaan', description: 'Transaksi, harga, dan kebutuhan barang' },
];

export const REGION_FILTERS = [
  'Semua Wilayah',
  'Umum (Lintas Wilayah)',
  'DKI Jakarta',
  'DI Yogyakarta',
  'Jawa Barat',
  'Jawa Timur',
  'Sulawesi Selatan',
  'Wilayah Belum Tercatat',
] as const;

export const REGION_ID_BY_NAME: Record<string, string> = {
  'Umum (Lintas Wilayah)': 'reg-umum',
  'DKI Jakarta': 'reg-dki',
  'DI Yogyakarta': 'reg-diy',
  'Jawa Barat': 'reg-jabar',
  'Jawa Timur': 'reg-jatim',
  'Sulawesi Selatan': 'reg-sulsel',
  'Wilayah Belum Tercatat': 'reg-unknown',
};

export const FALLBACK_CATEGORY_TREE: CategoryTreeNode[] = [
  {
    id: 'sapaan-interaksi',
    label: 'Sapaan & Interaksi Dasar',
    children: [
      { id: 'salam', label: 'Salam & Perkenalan' },
      { id: 'sopan-santun', label: 'Ungkapan Sopan Santun' },
    ],
  },
  {
    id: 'percakapan-inti',
    label: 'Kata Ganti & Kebutuhan',
    children: [
      { id: 'pronomina', label: 'Kata Ganti Orang' },
      { id: 'keinginan', label: 'Keinginan & Tindakan' },
      { id: 'pertanyaan', label: 'Kata Tanya' },
    ],
  },
  {
    id: 'pelayanan-publik',
    label: 'Pelayanan & Ruang Publik',
    children: [
      { id: 'kesehatan-medis', label: 'Layanan Kesehatan' },
      { id: 'administrasi-loket', label: 'Administrasi & Pendaftaran' },
      { id: 'transportasi-arah', label: 'Transportasi & Arah' },
    ],
  },
  {
    id: 'pendidikan-belajar',
    label: 'Pendidikan & Pembelajaran',
    children: [{ id: 'aktivitas-belajar', label: 'Aktivitas Kelas' }],
  },
];

export const FALLBACK_VOCABULARY: VocabularyEntry[] = [
  {
    id: 'voc-terima-kasih',
    gloss: 'TERIMA KASIH',
    title: 'Terima Kasih',
    categoryId: 'sopan-santun',
    categoryLabel: 'Ungkapan Sopan Santun',
    region: 'Umum (Lintas Wilayah)',
    description:
      'Ungkapan apresiasi atau rasa syukur setelah menerima bantuan, informasi, atau pelayanan.',
    usageNotes:
      'Dapat disertai ekspresi wajah ramah dan anggukan ringan untuk menekankan ketulusan.',
    sourceAttribution: 'Korpus Referensi Terbuka BISINDO - Dokumentasi Tim Linguistik Komunitas',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 2.4,
    movementPhases: [
      'Posisi awal jari di dekat bibir/dagu',
      'Gerakan membuka ke arah depan lawan bicara',
      'Posisi akhir telapak terbuka tenang',
    ],
    motionParameters: {
      handshape: 'Telapak tangan terbuka rapat, jari-jari lurus menyatu.',
      position: 'Dimulai di depan dagu atau bibir bagian bawah.',
      orientation: 'Telapak menghadap ke arah wajah penutur pada awal gerakan.',
      direction: 'Bergerak melengkung lembut ke depan menuju lawan bicara.',
      sequence: 'Satu gerakan mengalir dari dagu ke arah depan dada atas.',
      bodyRelative: 'Setinggi wajah bawah hingga ruang depan dada atas.',
    },
    variants: [
      {
        id: 'var-tk-1',
        label: 'Variasi Satu Tangan (Umum)',
        region: 'Umum (Lintas Wilayah)',
        source: 'Arsip Dokumentasi Komunitas Tuli Indonesia',
        validationStatus: 'Terverifikasi Manusia',
        durationSec: 2.4,
        notes: 'Digunakan secara luas dalam percakapan sehari-hari maupun formal.',
      },
      {
        id: 'var-tk-2',
        label: 'Variasi Dua Tangan (Formal)',
        region: 'DI Yogyakarta',
        source: 'Kontribusi Komunitas Tervalidasi',
        validationStatus: 'Terverifikasi Manusia',
        durationSec: 2.8,
        notes: 'Kedua tangan bergerak serempak untuk penekanan rasa hormat yang lebih kuat.',
      },
    ],
    relatedIds: ['voc-maaf', 'voc-halo'],
  },
  {
    id: 'voc-saya',
    gloss: 'SAYA',
    title: 'Saya',
    categoryId: 'pronomina',
    categoryLabel: 'Kata Ganti Orang',
    region: 'Umum (Lintas Wilayah)',
    description: 'Kata ganti orang pertama tunggal untuk merujuk pada diri sendiri dalam percakapan.',
    usageNotes: 'Pastikan gerakan menunjuk ke tengah dada dilakukan dengan jelas namun rileks.',
    sourceAttribution: 'Korpus Referensi Terbuka BISINDO - Seri Kosakata Dasar',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 1.8,
    movementPhases: [
      'Angkat tangan dominan ke depan dada',
      'Sentuh atau arahkan telunjuk ke tengah dada',
      'Tahan singkat',
    ],
    motionParameters: {
      handshape: 'Jari telunjuk terbuka atau telapak menyentuh dada secara ringan.',
      position: 'Tepat di bagian tengah dada.',
      orientation: 'Mengarah ke tubuh penutur.',
      direction: 'Mengarah masuk secara lembut ke tengah dada.',
      sequence: 'Gerakan tunggal langsung menuju titik dada.',
      bodyRelative: 'Sentral pada area sternum atau dada tengah.',
    },
    variants: [
      {
        id: 'var-saya-1',
        label: 'Telunjuk ke Dada',
        region: 'Umum (Lintas Wilayah)',
        source: 'Korpus Referensi Terbuka BISINDO',
        validationStatus: 'Terverifikasi Manusia',
        durationSec: 1.8,
        notes: 'Bentuk rujukan diri paling umum dalam percakapan.',
      },
    ],
    relatedIds: ['voc-ingin', 'voc-belajar', 'voc-perlu'],
  },
  {
    id: 'voc-ingin',
    gloss: 'INGIN',
    title: 'Ingin / Mau',
    categoryId: 'keinginan',
    categoryLabel: 'Keinginan & Tindakan',
    region: 'Umum (Lintas Wilayah)',
    description: 'Menyatakan maksud, kehendak, atau keinginan melakukan maupun meminta sesuatu.',
    usageNotes: 'Sering dirangkaikan sebelum kata kerja seperti BELAJAR, TANYA, atau BANTUAN.',
    sourceAttribution: 'Dokumentasi Pembelajaran Dasar BISINDO Nasional',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 2.1,
    movementPhases: [
      'Posisi tangan di area dada atau leher bawah',
      'Gerakan menarik ringan sesuai variasi',
      'Transisi ke kata kerja berikutnya',
    ],
    motionParameters: {
      handshape: 'Jari-jari sedikit melengkung terbuka atau menyentuh area dada atas.',
      position: 'Ruang depan dada bagian atas.',
      orientation: 'Telapak menghadap ke arah tubuh.',
      direction: 'Tarik perlahan mendekati tubuh.',
      sequence: 'Satu tarikan pendek yang tegas.',
      bodyRelative: 'Ruang netral di depan dada.',
    },
    variants: [
      {
        id: 'var-ingin-1',
        label: 'Variasi Percakapan Umum',
        region: 'DKI Jakarta',
        source: 'Dokumentasi Komunitas Tuli',
        validationStatus: 'Terverifikasi Manusia',
        durationSec: 2.1,
        notes: 'Variasi yang umum dijumpai di wilayah perkotaan lintas daerah.',
      },
    ],
    relatedIds: ['voc-saya', 'voc-belajar', 'voc-perlu'],
  },
  {
    id: 'voc-belajar',
    gloss: 'BELAJAR',
    title: 'Belajar',
    categoryId: 'aktivitas-belajar',
    categoryLabel: 'Aktivitas Kelas',
    region: 'Umum (Lintas Wilayah)',
    description: 'Aktivitas memahami pengetahuan baru, berlatih bahasa isyarat, atau mengikuti materi.',
    usageNotes: 'Perhatikan transisi posisi tangan dari telapak terbuka di bawah menuju arah dahi.',
    sourceAttribution: 'Modul Literasi Visual BISINDO - Seri Pendidikan',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 2.6,
    movementPhases: [
      'Tangan non-dominan terbuka sebagai alas atau buku',
      'Tangan dominan mengambil informasi dari telapak',
      'Arahkan menuju pelipis atau dahi',
    ],
    motionParameters: {
      handshape: 'Tangan non-dominan rata terbuka; tangan dominan menguncup ringan saat bergerak ke atas.',
      position: 'Dari ruang depan perut atas menuju dahi.',
      orientation: 'Telapak non-dominan menghadap atas; tangan dominan menghadap bawah lalu ke dahi.',
      direction: 'Vertikal diagonal dari telapak bawah ke arah kepala.',
      sequence: 'Ambil dari telapak terbuka kemudian sentuh ringan dekat dahi.',
      bodyRelative: 'Antara ruang dada bawah hingga area dahi.',
    },
    variants: [
      {
        id: 'var-belajar-1',
        label: 'Variasi Standar Pembelajaran',
        region: 'Umum (Lintas Wilayah)',
        source: 'Modul Literasi Visual BISINDO',
        validationStatus: 'Terverifikasi Manusia',
        durationSec: 2.6,
        notes: 'Metafora visual menyerap ilmu dari bacaan ke pikiran.',
      },
    ],
    relatedIds: ['voc-saya', 'voc-ingin', 'voc-ulang'],
  },
  {
    id: 'voc-halo',
    gloss: 'HALO',
    title: 'Halo / Hai',
    categoryId: 'salam',
    categoryLabel: 'Salam & Perkenalan',
    region: 'Umum (Lintas Wilayah)',
    description:
      'Sapaan pembuka untuk memulai percakapan atau menarik perhatian lawan bicara secara sopan.',
    usageNotes: 'Gunakan kontak mata yang wajar sebelum memulai kalimat utama.',
    sourceAttribution: 'Korpus Referensi Terbuka BISINDO',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 1.9,
    movementPhases: [
      'Angkat telapak tangan setinggi bahu atau pelipis',
      'Ayunkan pendek ke samping luar',
      'Turunkan kembali ke posisi netral',
    ],
    motionParameters: {
      handshape: 'Telapak tangan terbuka dengan jari-jari rileks.',
      position: 'Di samping wajah atau sedikit di atas bahu.',
      orientation: 'Telapak menghadap ke arah lawan bicara.',
      direction: 'Gerakan ayun pendek ke samping kanan-kiri atau dari pelipis ke luar.',
      sequence: 'Satu hingga dua ayunan ringan.',
      bodyRelative: 'Sisi kanan atau kiri kepala setinggi pelipis.',
    },
    variants: [],
    relatedIds: ['voc-selamat-pagi', 'voc-terima-kasih'],
  },
  {
    id: 'voc-selamat-pagi',
    gloss: 'SELAMAT PAGI',
    title: 'Selamat Pagi',
    categoryId: 'salam',
    categoryLabel: 'Salam & Perkenalan',
    region: 'Umum (Lintas Wilayah)',
    description:
      'Sapaan waktu pada pagi hari dalam konteks keseharian, sekolah, maupun layanan publik.',
    usageNotes: 'Terdiri dari rangkaian komponen isyarat SELAMAT diikuti PAGI secara berkesinambungan.',
    sourceAttribution: 'Dokumentasi Komunitas Tuli Lintas Daerah',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 3.0,
    movementPhases: [
      'Isyarat komponen pertama (SELAMAT)',
      'Transisi halus di ruang dada',
      'Isyarat komponen kedua (PAGI atau matahari terbit)',
    ],
    motionParameters: {
      handshape: 'Kombinasi dua tahap bentuk tangan berurutan.',
      position: 'Ruang depan dada.',
      orientation: 'Menyesuaikan transisi dari sapaan ke gerakan naik.',
      direction: 'Mengalir naik melambangkan terbitnya pagi.',
      sequence: 'Dua segmen gerakan berurutan.',
      bodyRelative: 'Ruang tengah di depan dada.',
    },
    variants: [
      {
        id: 'var-sp-jabar',
        label: 'Variasi Jawa Barat',
        region: 'Jawa Barat',
        source: 'Kontribusi Komunitas Bandung',
        validationStatus: 'Terverifikasi Manusia',
        durationSec: 2.9,
        notes: 'Perbedaan ringan pada posisi lengan bawah saat membentuk isyarat PAGI.',
      },
    ],
    relatedIds: ['voc-halo', 'voc-terima-kasih'],
  },
  {
    id: 'voc-bantuan',
    gloss: 'BANTUAN',
    title: 'Bantuan / Tolong',
    categoryId: 'administrasi-loket',
    categoryLabel: 'Administrasi & Pendaftaran',
    region: 'Umum (Lintas Wilayah)',
    description:
      'Memohon dukungan, pertolongan, atau pendampingan informasi di ruang layanan maupun darurat.',
    usageNotes:
      'Arah gerakan dapat disesuaikan (menuju diri sendiri untuk bantu saya atau menuju lawan bicara untuk saya bantu Anda).',
    sourceAttribution: 'Seri Aksesibilitas Pelayanan Publik BISINDO',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 2.3,
    movementPhases: [
      'Satu tangan mengepal dengan ibu jari ke atas di atas telapak tangan lainnya',
      'Angkat kedua tangan bersama sedikit ke atas atau arah tujuan',
    ],
    motionParameters: {
      handshape: 'Tangan atas mengepal dengan ibu jari tegak; tangan bawah terbuka menopang.',
      position: 'Di depan dada bawah.',
      orientation: 'Telapak penopang menghadap ke atas.',
      direction: 'Diangkat perlahan bersama-sama.',
      sequence: 'Tumpu lalu angkat secara mantap.',
      bodyRelative: 'Ruang netral depan tubuh.',
    },
    variants: [],
    relatedIds: ['voc-perlu', 'voc-dokter', 'voc-pendaftaran'],
  },
  {
    id: 'voc-perlu',
    gloss: 'PERLU',
    title: 'Perlu / Butuh',
    categoryId: 'keinginan',
    categoryLabel: 'Keinginan & Tindakan',
    region: 'Umum (Lintas Wilayah)',
    description: 'Menjelaskan kebutuhan spesifik terhadap layanan, dokumen, atau tindakan medis.',
    usageNotes: 'Sangat berguna pada konteks loket layanan publik dan fasilitas kesehatan.',
    sourceAttribution: 'Seri Aksesibilitas Pelayanan Publik BISINDO',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 2.0,
    movementPhases: [
      'Bentuk jari telunjuk melengkung ringan',
      'Gerakkan turun pendek secara tegas di ruang depan',
    ],
    motionParameters: {
      handshape: 'Telunjuk sedikit menekuk di depan ruang dada.',
      position: 'Ruang depan bahu atau dada dominan.',
      orientation: 'Sisi tangan menghadap ke depan.',
      direction: 'Gerakan pendek ke bawah dua kali ringan.',
      sequence: 'Gerakan ritmis singkat.',
      bodyRelative: 'Depan dada sisi dominan.',
    },
    variants: [],
    relatedIds: ['voc-bantuan', 'voc-dokter', 'voc-pendaftaran'],
  },
  {
    id: 'voc-dokter',
    gloss: 'DOKTER',
    title: 'Dokter',
    categoryId: 'kesehatan-medis',
    categoryLabel: 'Layanan Kesehatan',
    region: 'Umum (Lintas Wilayah)',
    description: 'Merujuk pada tenaga medis pemeriksa di rumah sakit, puskesmas, atau klinik.',
    usageNotes: 'Pastikan sentuhan pada bagian dalam pergelangan tangan terlihat jelas oleh kamera.',
    sourceAttribution: 'Glosarium Komunikasi Kesehatan Inklusif',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 2.4,
    movementPhases: [
      'Posisikan pergelangan tangan non-dominan menghadap atas',
      'Sentuhkan dua jari tangan dominan seperti memeriksa denyut nadi',
    ],
    motionParameters: {
      handshape: 'Telunjuk dan jari tengah rapat menyentuh nadi pergelangan.',
      position: 'Pergelangan tangan non-dominan di depan dada.',
      orientation: 'Pergelangan menghadap agak ke atas.',
      direction: 'Ketukan lembut dua kali pada titik nadi.',
      sequence: 'Posisikan lengan lalu sentuh titik pergelangan.',
      bodyRelative: 'Depan dada bawah.',
    },
    variants: [],
    relatedIds: ['voc-bantuan', 'voc-perlu'],
  },
  {
    id: 'voc-pendaftaran',
    gloss: 'PENDAFTARAN',
    title: 'Pendaftaran / Registrasi',
    categoryId: 'administrasi-loket',
    categoryLabel: 'Administrasi & Pendaftaran',
    region: 'DKI Jakarta',
    description: 'Merujuk pada loket administrasi, pengisian formulir awal, atau pencatatan antrean.',
    usageNotes:
      'Variasi isyarat dapat berbeda antar daerah; sertakan teks konfirmasi bila di loket baru.',
    sourceAttribution: 'Kontribusi Petugas & Komunitas Layanan Publik',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 2.7,
    movementPhases: [
      'Telapak non-dominan terbuka miring seperti lembar kertas',
      'Tangan dominan menempel atau mencatat berurutan pada telapak',
    ],
    motionParameters: {
      handshape: 'Telapak rata sebagai bidang dokumen dan jari mencatat.',
      position: 'Di depan dada tengah.',
      orientation: 'Bidang telapak menghadap serong ke penutur.',
      direction: 'Menyentuh bagian atas lalu bawah telapak.',
      sequence: 'Dua ketukan pencatatan terstruktur.',
      bodyRelative: 'Ruang depan dada.',
    },
    variants: [
      {
        id: 'var-daftar-jatim',
        label: 'Variasi Jawa Timur',
        region: 'Jawa Timur',
        source: 'Kontribusi Komunitas Jawa Timur',
        validationStatus: 'Menunggu Validasi',
        durationSec: 2.5,
        notes: 'Sedang dalam antrean peninjauan validator bahasa.',
      },
    ],
    relatedIds: ['voc-dimana', 'voc-bantuan'],
  },
  {
    id: 'voc-dimana',
    gloss: 'DIMANA',
    title: 'Di Mana',
    categoryId: 'pertanyaan',
    categoryLabel: 'Kata Tanya',
    region: 'Umum (Lintas Wilayah)',
    description: 'Kata tanya untuk menanyakan lokasi ruangan, loket, stasiun, atau alamat.',
    usageNotes:
      'Ekspresi alis sedikit terangkat merupakan bagian penting tata bahasa visual BISINDO.',
    sourceAttribution: 'Korpus Referensi Terbuka BISINDO',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 2.0,
    movementPhases: [
      'Kedua telapak tangan terbuka menghadap atas di samping depan tubuh',
      'Gerakkan ringan ke kanan-kiri disertai ekspresi tanya',
    ],
    motionParameters: {
      handshape: 'Kedua telapak terbuka menghadap ke atas.',
      position: 'Setinggi siku di depan sisi tubuh.',
      orientation: 'Telapak menghadap ke atas.',
      direction: 'Goyangan horizontal pendek.',
      sequence: 'Gerakan simultan dengan ekspresi non-manual tanya.',
      bodyRelative: 'Kanan dan kiri depan pinggang atas.',
    },
    variants: [],
    relatedIds: ['voc-pendaftaran', 'voc-tiket'],
  },
  {
    id: 'voc-maaf',
    gloss: 'MAAF',
    title: 'Maaf / Permisi',
    categoryId: 'sopan-santun',
    categoryLabel: 'Ungkapan Sopan Santun',
    region: 'Umum (Lintas Wilayah)',
    description:
      'Digunakan untuk meminta maaf, menyela pembicaraan dengan sopan, atau meminta pengulangan.',
    usageNotes: 'Padukan dengan anggukan sopan.',
    sourceAttribution: 'Korpus Referensi Terbuka BISINDO',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 2.1,
    movementPhases: [
      'Kepalkan tangan atau telapak di dada sesuai variasi',
      'Gerakan melingkar lembut di dada atau katup tangan',
    ],
    motionParameters: {
      handshape: 'Telapak menyatu atau tangan di dada.',
      position: 'Tepat di depan dada.',
      orientation: 'Menghadap ke dalam atau menyatu vertikal.',
      direction: 'Melingkar perlahan atau anggukan tangan.',
      sequence: 'Gerakan halus berulang dua kali.',
      bodyRelative: 'Tengah dada.',
    },
    variants: [],
    relatedIds: ['voc-ulang', 'voc-terima-kasih'],
  },
  {
    id: 'voc-ulang',
    gloss: 'ULANG',
    title: 'Ulangi / Sekali Lagi',
    categoryId: 'aktivitas-belajar',
    categoryLabel: 'Aktivitas Kelas',
    region: 'Umum (Lintas Wilayah)',
    description: 'Meminta lawan bicara mengulangi isyarat atau penjelasan sebelumnya.',
    usageNotes: 'Sangat membantu saat belajar maupun ketika pencahayaan atau koneksi kurang jelas.',
    sourceAttribution: 'Modul Literasi Visual BISINDO',
    validationStatus: 'Terverifikasi Manusia',
    durationSec: 2.2,
    movementPhases: [
      'Tangan dominan melengkung terbuka',
      'Ayunkan memutar balik menuju telapak tangan non-dominan',
    ],
    motionParameters: {
      handshape: 'Jari-jari rapat sedikit melengkung.',
      position: 'Ruang depan dada.',
      orientation: 'Melengkung dari luar masuk ke telapak.',
      direction: 'Melengkung memutar ke dalam.',
      sequence: 'Satu lengkungan tegas berakhir di telapak penopang.',
      bodyRelative: 'Depan dada tengah.',
    },
    variants: [],
    relatedIds: ['voc-maaf', 'voc-belajar'],
  },
  {
    id: 'voc-tiket',
    gloss: 'TIKET',
    title: 'Tiket / Karcis',
    categoryId: 'transportasi-arah',
    categoryLabel: 'Transportasi & Arah',
    region: 'Wilayah Belum Tercatat',
    description: 'Merujuk pada tiket perjalanan kereta, bus, atau nomor bukti masuk layanan.',
    usageNotes: 'Asal wilayah spesifik pada entri arsip ini belum tercatat lengkap.',
    sourceAttribution: 'Arsip Komunitas Transportasi Inklusif (Metadata Wilayah Belum Lengkap)',
    validationStatus: 'Sumber Belum Lengkap',
    durationSec: 2.0,
    movementPhases: [
      'Bentuk persegi kecil atau jepitan kartu',
      'Ketuk atau lubangi tepi telapak seperti pemeriksaan tiket',
    ],
    motionParameters: {
      handshape: 'Telunjuk dan jari tengah menjepit tepi telapak tangan lain.',
      position: 'Depan dada.',
      orientation: 'Saling berhadapan tegak.',
      direction: 'Jepitan singkat satu kali.',
      sequence: 'Posisikan bidang kartu lalu jepit.',
      bodyRelative: 'Depan dada tengah.',
    },
    variants: [],
    relatedIds: ['voc-dimana', 'voc-bantuan'],
  },
];

export const FALLBACK_LESSONS: CoachLesson[] = [
  {
    id: 'les-sapaan-dasar',
    title: 'Sapaan & Kesantunan Sehari-hari',
    category: 'Interaksi Dasar',
    difficulty: 'Dasar',
    durationMinutes: 10,
    objective:
      'Menguasai sapaan pembuka, ucapan terima kasih, dan permohonan maaf dengan orientasi tangan serta ekspresi non-manual yang tepat.',
    progressPercent: 0,
    vocabularyIds: ['voc-halo', 'voc-selamat-pagi', 'voc-terima-kasih', 'voc-maaf'],
    regionalNote:
      'Menyertakan referensi umum lintas wilayah serta contoh variasi Jawa Barat dan DI Yogyakarta sebagai wawasan opsional.',
  },
  {
    id: 'les-kalimat-keinginan',
    title: 'Menyatakan Keinginan & Aktivitas Belajar',
    category: 'Percakapan Inti',
    difficulty: 'Dasar',
    durationMinutes: 12,
    objective:
      'Merangkai kosakata rujukan diri, keinginan, dan aktivitas belajar untuk membentuk kalimat sederhana yang jelas.',
    progressPercent: 0,
    vocabularyIds: ['voc-saya', 'voc-ingin', 'voc-belajar', 'voc-ulang'],
    regionalNote: 'Fokus pada keterbacaan transisi antar isyarat terisolasi.',
  },
  {
    id: 'les-layanan-publik',
    title: 'Komunikasi di Loket Layanan & Kesehatan',
    category: 'Pelayanan Inklusif',
    difficulty: 'Menengah',
    durationMinutes: 15,
    objective:
      'Memahami dan mempraktikkan kosakata kunci saat menanyakan ruang pendaftaran, meminta bantuan, atau merujuk tenaga medis.',
    progressPercent: 0,
    vocabularyIds: ['voc-perlu', 'voc-bantuan', 'voc-pendaftaran', 'voc-dokter', 'voc-dimana'],
    regionalNote:
      'Menampilkan catatan variasi daerah agar petugas layanan memahami keragaman penutur BISINDO.',
  },
  {
    id: 'les-transportasi',
    title: 'Navigasi Ruang Publik & Transportasi',
    category: 'Mobilitas',
    difficulty: 'Terapan',
    durationMinutes: 10,
    objective: 'Berlatih menanyakan arah loket dan tiket perjalanan secara ringkas di lingkungan ramai.',
    progressPercent: 0,
    vocabularyIds: ['voc-dimana', 'voc-tiket', 'voc-bantuan', 'voc-terima-kasih'],
    regionalNote:
      'Beberapa kosakata transportasi memiliki variasi lokal yang terus didokumentasikan bersama komunitas.',
  },
];

export const FALLBACK_DATASET_SOURCES: DatasetSourceEntry[] = [
  {
    id: 'src-korpus-terbuka',
    name: 'Korpus Referensi Terbuka BISINDO',
    sourceUrl: null,
    licenseInformation: 'Lisensi Pendidikan & Aksesibilitas Terbuka',
    regionalCoverage: 'Lintas Wilayah Indonesia',
    usageConditions:
      'Hanya untuk penelitian, pendidikan, dan teknologi asistif dengan atribusi sumber.',
    verificationStatus: 'Terverifikasi',
  },
  {
    id: 'src-kontribusi-komunitas',
    name: 'Kontribusi Komunitas Signova (Dengan Persetujuan Terpisah)',
    sourceUrl: null,
    licenseInformation: 'Persetujuan Publikasi & Pelatihan Independen',
    regionalCoverage: 'Multi-Wilayah (Opsional)',
    usageConditions: 'Sampel pelatihan hanya dipakai bila persetujuan training diberikan secara eksplisit.',
    verificationStatus: 'Terverifikasi',
  },
];

export function createDefaultRecognitionGraph(): ContextRecognitionGraph {
  const graph = new ContextRecognitionGraph();
  graph.addContextAffinity('umum', 'TERIMA KASIH', 0.08);
  graph.addContextAffinity('umum', 'HALO', 0.08);
  graph.addContextAffinity('umum', 'SAYA', 0.06);
  graph.addContextAffinity('pendidikan', 'BELAJAR', 0.12);
  graph.addContextAffinity('pendidikan', 'ULANG', 0.1);
  graph.addContextAffinity('pendidikan', 'INGIN', 0.07);
  graph.addContextAffinity('administrasi', 'PENDAFTARAN', 0.13);
  graph.addContextAffinity('administrasi', 'BANTUAN', 0.1);
  graph.addContextAffinity('administrasi', 'DIMANA', 0.08);
  graph.addContextAffinity('kesehatan', 'DOKTER', 0.14);
  graph.addContextAffinity('kesehatan', 'BANTUAN', 0.1);
  graph.addContextAffinity('kesehatan', 'PERLU', 0.09);
  graph.addContextAffinity('transportasi', 'TIKET', 0.14);
  graph.addContextAffinity('transportasi', 'DIMANA', 0.1);
  graph.addContextAffinity('perbelanjaan', 'PERLU', 0.09);
  graph.addContextAffinity('perbelanjaan', 'TERIMA KASIH', 0.08);

  graph.addTokenTransition('SAYA', 'INGIN', 0.09);
  graph.addTokenTransition('SAYA', 'PERLU', 0.09);
  graph.addTokenTransition('INGIN', 'BELAJAR', 0.11);
  graph.addTokenTransition('PERLU', 'BANTUAN', 0.11);
  graph.addTokenTransition('BANTUAN', 'DOKTER', 0.08);
  graph.addTokenTransition('DIMANA', 'PENDAFTARAN', 0.1);
  return graph;
}
