import type { Metadata } from 'next';
import { PublicInfoPage } from '@/features/public/PublicInfoPage';

export const metadata: Metadata = {
  title: 'Ketentuan Layanan',
  description: 'Ketentuan penggunaan platform asistif dan kontribusi komunitas Signova.',
};

export default function KetentuanPage() {
  return <PublicInfoPage active="terms" />;
}
