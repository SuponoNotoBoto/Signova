import type { Metadata } from 'next';
import { CoachFeature } from '@/features/coach/CoachFeature';

export const metadata: Metadata = {
  title: 'Signova Coach',
  description: 'Pembelajaran gerakan BISINDO berbasis video referensi tervalidasi dan pengulangan adaptif.',
};

export default async function CoachPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; vocab?: string }>;
}) {
  const params = await searchParams;
  const initialTab =
    params.tab === 'adaptive' || params.tab === 'practice' ? params.tab : 'overview';
  return <CoachFeature initialTab={initialTab} initialVocabId={params.vocab} />;
}
