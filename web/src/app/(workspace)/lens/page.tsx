import type { Metadata } from 'next';
import { LensFeature } from '@/features/lens/LensFeature';

export const metadata: Metadata = {
  title: 'Signova Lens',
  description: 'Kamus BISINDO lintas wilayah, perbandingan variasi isyarat, dan pencarian visual.',
};

export default async function LensPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const initialTab =
    params.tab === 'visual-search' || params.tab === 'compare' ? params.tab : 'dictionary';
  return <LensFeature initialTab={initialTab} />;
}
