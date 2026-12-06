import type { Metadata } from 'next';
import { IBM_Plex_Mono, Instrument_Serif, Manrope } from 'next/font/google';
import { SignovaProvider } from '@/context/SignovaContext';
import { ToastProvider } from '@/components/shared/ToastProvider';
import { AuthTransitionProvider } from '@/components/shared/AuthTransitionProvider';
import './globals.css';

const instrumentSerif = Instrument_Serif({
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Signova - Platform Komunikasi, Kamus, dan Belajar BISINDO',
    template: '%s | Signova',
  },
  description:
    'Platform web responsif untuk komunikasi dua arah, pencarian kamus visual, pembelajaran adaptif, dan dokumentasi komunitas Bahasa Isyarat Indonesia (BISINDO).',
  icons: {
    icon: '/icon.png',
    apple: '/apple-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${instrumentSerif.variable} ${manrope.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-[#F8F7F4] text-[#141414] antialiased">
        <SignovaProvider>
          <ToastProvider>
            <AuthTransitionProvider>{children}</AuthTransitionProvider>
          </ToastProvider>
        </SignovaProvider>
      </body>
    </html>
  );
}
