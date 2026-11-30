import type { Metadata } from 'next';
import { PublicInfoPage } from '@/features/public/PublicInfoPage';

export const metadata: Metadata = {
  title: 'Tentang Signova',
  description: 'Visi, fokus BISINDO lintas wilayah, dan prinsip teknologi asistif Signova.',
};

export default function TentangPage() {
  return <PublicInfoPage active="about" />;
}
