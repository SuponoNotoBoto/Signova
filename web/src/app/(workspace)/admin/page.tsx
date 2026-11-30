import type { Metadata } from 'next';
import { AdminFeature } from '@/features/admin/AdminFeature';

export const metadata: Metadata = {
  title: 'Administrator',
  description: 'Tata kelola taksonomi BISINDO, dataset, registri model AI, dan audit Signova.',
};

export default function AdminPage() {
  return <AdminFeature />;
}
