import type { Metadata } from 'next';
import { AuthView } from '@/features/auth/AuthView';

export const metadata: Metadata = {
  title: 'Daftar Akun',
  description: 'Buat akun Signova baru untuk berkomunikasi, belajar, dan berkontribusi pada dokumentasi BISINDO.',
};

export default function DaftarPage() {
  return <AuthView mode="register" />;
}
