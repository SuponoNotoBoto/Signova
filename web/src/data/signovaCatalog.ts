import { ContextRecognitionGraph } from '@/structures/graph';
import type { CategoryTreeNode } from '@/structures/tree';

export type UserRole =
  | 'guest'
  | 'user'
  | 'officer'
  | 'contributor'
  | 'validator'
  | 'admin';

export const ROLE_LABELS: Record<UserRole, string> = {
  guest: 'Tamu (Guest)',
  user: 'Pengguna Terdaftar',
  officer: 'Petugas Layanan',
  contributor: 'Kontributor',
  validator: 'Validator Bahasa',
  admin: 'Administrator',
};

export interface SignVariant {
  id: string;
  label: string;
  region: string;
  regionId?: string | null;
  source: string;
  validationStatus: 'Terverifikasi Manusia' | 'Menunggu Validasi' | 'Referensi Komunitas';
  durationSec: number;
  notes: string;
  videoStoragePath?: string | null;
}

export interface VocabularyEntry {
  id: string;
  gloss: string;
  title: string;
  categoryId: string;
  categoryLabel: string;
  region: string;
  regionId?: string | null;
  description: string;
  usageNotes: string;
  sourceAttribution: string;
  validationStatus: 'Terverifikasi Manusia' | 'Dalam Tinjauan' | 'Sumber Belum Lengkap';
  durationSec: number;
  movementPhases: string[];
  motionParameters: {
    handshape: string;
    position: string;
    orientation: string;
    direction: string;
    sequence: string;
    bodyRelative: string;
  };
  variants: SignVariant[];
  relatedIds: string[];
  embeddingVector?: number[];
}

export interface ContextOption {
  id: string;
  label: string;
  description: string;
}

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

export const DICTIONARY_CATEGORY_TREE: CategoryTreeNode[] = [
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

export interface CoachLesson {
  id: string;
  title: string;
  category: string;
  difficulty: 'Dasar' | 'Menengah' | 'Terapan';
  durationMinutes: number;
  objective: string;
  vocabularyIds: string[];
  regionalNote: string;
}

export interface QualityCheckMetric {
  id: string;
  label: string;
  status: 'pass' | 'warning' | 'fail';
  measuredValue: string;
  warningText?: string;
  suggestedAction?: string;
}

export interface ContributionItem {
  id: string;
  referenceCode: string;
  type: 'Kosakata Baru' | 'Variasi Isyarat' | 'Koreksi Referensi' | 'Laporan Referensi';
  gloss: string;
  category: string;
  region: string;
  contributorName: string;
  sourceInfo: string;
  description: string;
  usageNotes: string;
  fileName: string;
  fileSize: string;
  submittedAt: string;
  status:
    | 'Pemeriksaan Teknis'
    | 'Menunggu Tinjauan'
    | 'Perlu Revisi'
    | 'Disetujui'
    | 'Ditolak';
  overallTechnicalStatus:
    | 'Lolos Pemeriksaan Teknis'
    | 'Perlu Ditinjau'
    | 'Disarankan Unggah Ulang'
    | 'Pemeriksaan Gagal';
  publishConsent: boolean;
  trainingDatasetConsent: boolean;
  validatorNotes?: string;
  qualityMetrics: QualityCheckMetric[];
  revisionHistory: Array<{ date: string; actor: string; note: string }>;
}

export interface DatasetSourceItem {
  id: string;
  name: string;
  sourceUrl: string | null;
  licenseInformation: string;
  regionalCoverage: string;
  usageConditions: string;
  verificationStatus: string;
}

export interface AiModelVersionItem {
  id: string;
  version: string;
  isActive: boolean;
  modelStoragePath: string | null;
  labelsStoragePath: string | null;
  evaluationMetrics: Record<string, unknown>;
  supportedVocabulary: string[];
  coverageMetadata: Record<string, unknown>;
  createdAt: string;
}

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
