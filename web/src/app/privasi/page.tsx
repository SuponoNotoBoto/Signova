import type { Metadata } from 'next';
import { PublicInfoPage } from '@/features/public/PublicInfoPage';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi',
  description: 'Komitmen privasi Signova: tanpa perekaman default, tanpa identifikasi wajah, dan kontrol persetujuan.',
};

export default function PrivasiPage() {
  return <PublicInfoPage active="privacy" />;
}
