import type { Metadata } from 'next';
import { SettingsFeature } from '@/features/settings/SettingsFeature';

export const metadata: Metadata = {
  title: 'Pengaturan',
  description: 'Pengaturan profil, aksesibilitas, suara, dan kendali privasi Signova.',
};

export default function PengaturanPage() {
  return <SettingsFeature />;
}
