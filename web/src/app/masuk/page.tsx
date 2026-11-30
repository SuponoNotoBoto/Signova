import type { Metadata } from 'next';
import { AuthView } from '@/features/auth/AuthView';

export const metadata: Metadata = {
  title: 'Masuk',
  description: 'Masuk ke akun Signova atau lanjutkan sebagai pengguna tamu.',
};

export default function MasukPage() {
  return <AuthView mode="login" />;
}
