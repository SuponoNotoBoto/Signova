const SIGN_IMAGE_MAP: Record<string, string> = {
  AIR: '/images/signs/air.jpg',
  APA: '/images/signs/apa.jpg',
  BAGAIMANA: '/images/signs/bagaimana.jpg',
  BELAJAR: '/images/signs/belajar.jpg',
  BERANGKAT: '/images/signs/berangkat.jpg',
  CARI: '/images/signs/cari.jpg',
  DATANG: '/images/signs/datang.jpg',
  DENGAR: '/images/signs/dengar.jpg',
  'DI MANA': '/images/signs/di-mana.jpg',
  DIMANA: '/images/signs/di-mana.jpg',
  HARI: '/images/signs/hari.jpg',
  HIJAU: '/images/signs/hijau.jpg',
  HITAM: '/images/signs/hitam.jpg',
  INGAT: '/images/signs/ingat.jpg',
  KAPAN: '/images/signs/kapan.jpg',
  KELUARGA: '/images/signs/keluarga.jpg',
  KUNING: '/images/signs/kuning.jpg',
  LAGI: '/images/signs/lagi.jpg',
  MAAF: '/images/signs/maaf.jpg',
  MAKAN: '/images/signs/makan.jpg',
  MALAM: '/images/signs/malam.jpg',
  MENGAPA: '/images/signs/mengapa.jpg',
  MERAH: '/images/signs/merah.jpg',
  MOTOR: '/images/signs/motor.jpg',
  PAGI: '/images/signs/selamat-pagi.jpg',
  'SELAMAT PAGI': '/images/signs/selamat-pagi.jpg',
  RUMAH: '/images/signs/rumah.jpg',
  SAYA: '/images/signs/saya.jpg',
  SIANG: '/images/signs/siang.jpg',
  SIAPA: '/images/signs/siapa.jpg',
  SORE: '/images/signs/sore.jpg',
  TEMAN: '/images/signs/teman.jpg',
  'TERIMA KASIH': '/images/signs/terima-kasih.jpg',
  TULI: '/images/signs/tuli.jpg',
};

const MODEL_GLOSS_ALIAS: Record<string, string> = {
  DIMANA: 'DI MANA',
  PAGI: 'SELAMAT PAGI',
};

export function getSignReferenceImage(gloss: string): string | null {
  const key = gloss.trim().toUpperCase();
  return SIGN_IMAGE_MAP[key] ?? null;
}

export function normalizeGlossForModel(gloss: string): string {
  const key = gloss.trim().toUpperCase();
  return MODEL_GLOSS_ALIAS[key] ?? key;
}
