import type { Metadata } from 'next';
import { CommunityFeature } from '@/features/community/CommunityFeature';

export const metadata: Metadata = {
  title: 'Signova Community',
  description: 'Kontribusi kosakata dan variasi wilayah BISINDO dengan persetujuan terpisah.',
};

export default function CommunityPage() {
  return <CommunityFeature />;
}
