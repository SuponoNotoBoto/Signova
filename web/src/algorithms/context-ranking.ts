import type {
  BaseCandidate,
  ContextRecognitionGraph,
  RankedCandidate,
} from '@/structures/graph';
import type { SentenceToken } from '@/structures/linked-list';

export function rankCandidatesWithContext(
  graph: ContextRecognitionGraph,
  baseCandidates: BaseCandidate[],
  activeContext: string,
  lastConfirmedGloss?: string
): RankedCandidate[] {
  return graph.rankCandidates(baseCandidates, activeContext, lastConfirmedGloss);
}

export function buildNaturalIndonesianSuggestion(tokens: SentenceToken[]): string {
  if (tokens.length === 0) return '';
  const glosses = tokens.map((t) => t.gloss.trim().toUpperCase()).filter(Boolean);
  if (glosses.length === 0) return '';

  const joined = glosses.join(' ');

  const phraseRules: Record<string, string> = {
    'SAYA INGIN BELAJAR': 'Saya ingin belajar.',
    'SAYA INGIN BELAJAR BISINDO': 'Saya ingin belajar BISINDO.',
    'TERIMA KASIH BANYAK': 'Terima kasih banyak.',
    'TERIMA KASIH': 'Terima kasih.',
    'SELAMAT PAGI': 'Selamat pagi.',
    'SELAMAT PAGI SAYA PERLU BANTUAN': 'Selamat pagi, saya memerlukan bantuan.',
    'SAYA PERLU BANTUAN': 'Saya memerlukan bantuan.',
    'SAYA PERLU BANTUAN DOKTER': 'Saya memerlukan bantuan dokter.',
    'DIMANA RUANG PENDAFTARAN': 'Di mana ruang pendaftaran?',
    'MAAF BISA ULANG PELAN': 'Maaf, bisakah diulangi lebih perlahan?',
    'BERAPA HARGA TIKET': 'Berapa harga tiket ini?',
    'HALO NAMA SAYA': 'Halo, perkenalkan nama saya',
  };

  if (phraseRules[joined]) {
    return phraseRules[joined];
  }

  const wordMap: Record<string, string> = {
    SAYA: 'saya',
    KAMU: 'Anda',
    INGIN: 'ingin',
    MAU: 'ingin',
    BELAJAR: 'belajar',
    BISINDO: 'BISINDO',
    PERLU: 'memerlukan',
    BUTUH: 'membutuhkan',
    BANTUAN: 'bantuan',
    TOLONG: 'mohon bantuan',
    TERIMA_KASIH: 'terima kasih',
    'TERIMA KASIH': 'terima kasih',
    HALO: 'halo',
    MAAF: 'maaf',
    DOKTER: 'dokter',
    OBAT: 'obat',
    SAKIT: 'sakit',
    PENDAFTARAN: 'pendaftaran',
    TIKET: 'tiket',
    STASIUN: 'stasiun',
    KELAS: 'kelas',
    DIMANA: 'di mana',
    KAPAN: 'kapan',
    BERAPA: 'berapa',
    HARGA: 'harga',
    ULANG: 'diulangi',
    PELAN: 'lebih perlahan',
  };

  const mapped = glosses.map((g) => wordMap[g] ?? g.toLowerCase());
  const isQuestion = glosses.some((g) =>
    ['DIMANA', 'KAPAN', 'BERAPA', 'APAKAH', 'SIAPA'].includes(g)
  );
  const rawSentence = mapped.join(' ');
  const capitalized = rawSentence.charAt(0).toUpperCase() + rawSentence.slice(1);
  return `${capitalized}${isQuestion ? '?' : '.'}`;
}
