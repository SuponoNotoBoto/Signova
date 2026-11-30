import type { Metadata } from 'next';
import { AuthView } from '@/features/auth/AuthView';

export const metadata: Metadata = {
  title: 'Lupa Kata Sandi',
  description: 'Atur ulang kata sandi akun Signova Anda.',
};

export default function LupaKataSandiPage() {
  return <AuthView mode="forgot-password" />;
}
