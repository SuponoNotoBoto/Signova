import type { Metadata } from 'next';
import { LensFeature } from '@/features/lens/LensFeature';

export const metadata: Metadata = {
  title: 'Detail Kosakata | Signova Lens',
  description: 'Detail referensi kosakata BISINDO, parameter gerakan, dan variasi wilayah.',
};

export default async function LensDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LensFeature initialTab="detail" initialVocabId={id} />;
}
