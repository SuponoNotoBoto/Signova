import type { Metadata } from 'next';
import { PublicInfoPage } from '@/features/public/PublicInfoPage';

export const metadata: Metadata = {
  title: 'Keterbatasan AI',
  description: 'Penjelasan jujur mengenai cakupan model AI, validasi manusia, dan kendali pengguna di Signova.',
};

export default function KeterbatasanAiPage() {
  return <PublicInfoPage active="ai-limitations" />;
}
