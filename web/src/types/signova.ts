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

export interface UserProfile {
  id: string | null;
  name: string;
  email: string;
  role: UserRole;
  isAuthenticated: boolean;
  isGuest: boolean;
  purpose: string;
  regionalPreference: string;
  defaultContext: string;
  speechRate: number;
  autoSpeakConfirmed: boolean;
  saveHistoryConsent: boolean;
  reducedMotion: boolean;
  highContrastBorders: boolean;
  language: 'id' | 'en';
}

export interface SignVariant {
  id: string;
  label: string;
  region: string;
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
}

export interface ContextOption {
  id: string;
  label: string;
  description: string;
}

export interface CoachLesson {
  id: string;
  title: string;
  category: string;
  difficulty: 'Dasar' | 'Menengah' | 'Terapan';
  durationMinutes: number;
  objective: string;
  progressPercent: number;
  vocabularyIds: string[];
  regionalNote: string;
}

export interface SpacedRepetitionItem {
  id: string;
  vocabId: string;
  gloss: string;
  group: 'today' | 'upcoming' | 'newly_learned' | 'history';
  dueDateLabel: string;
  intervalDays: number;
  easeFactor: number;
  reason: string;
  lastFeedbackSummary: string;
}

export interface PracticeHistoryEntry {
  id: string;
  date: string;
  gloss: string;
  lessonTitle: string;
  note: string;
  trackingQuality: 'good' | 'poor';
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

export interface DatasetSourceEntry {
  id: string;
  name: string;
  sourceUrl: string | null;
  licenseInformation: string;
  regionalCoverage: string;
  usageConditions: string;
  verificationStatus: string;
}

export interface AiModelVersionEntry {
  id: string;
  version: string;
  isActive: boolean;
  modelStoragePath: string | null;
  labelsStoragePath: string | null;
  supportedVocabulary: string[];
  evaluationMetrics: Record<string, unknown>;
  coverageMetadata: Record<string, unknown>;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
}
