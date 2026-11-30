import type { Metadata } from 'next';
import { DashboardFeature } from '@/features/dashboard/DashboardFeature';

export const metadata: Metadata = {
  title: 'Ringkasan Ruang Kerja',
  description: 'Akses cepat modul Communicate, Coach, Lens, Community, dan jadwal latihan Signova.',
};

export default function RingkasanPage() {
  return <DashboardFeature />;
}
