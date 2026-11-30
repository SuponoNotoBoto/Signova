import type { Metadata } from 'next';
import { CommunicateFeature } from '@/features/communicate/CommunicateFeature';

export const metadata: Metadata = {
  title: 'Signova Communicate',
  description:
    'Pengenalan isyarat BISINDO, Context Graph, Sentence Builder, dan ruang percakapan dua arah.',
};

export default async function CommunicatePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const initialTab =
    params.tab === 'room' || params.tab === 'modes' ? params.tab : 'translator';
  return <CommunicateFeature initialTab={initialTab} />;
}
