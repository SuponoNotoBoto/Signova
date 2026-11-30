import type { Metadata } from 'next';
import { PublicInfoPage } from '@/features/public/PublicInfoPage';

export const metadata: Metadata = {
  title: 'Pusat Bantuan',
  description: 'Panduan penggunaan Signova Communicate, Coach, Lens, dan Community.',
};

export default function BantuanPage() {
  return <PublicInfoPage active="help" />;
}
