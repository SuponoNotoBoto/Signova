import type { Metadata } from 'next';
import { ValidatorFeature } from '@/features/validator/ValidatorFeature';

export const metadata: Metadata = {
  title: 'Ruang Validator Bahasa',
  description: 'Antrean tinjauan dan validasi linguistik kontribusi BISINDO.',
};

export default function ValidatorPage() {
  return <ValidatorFeature />;
}
