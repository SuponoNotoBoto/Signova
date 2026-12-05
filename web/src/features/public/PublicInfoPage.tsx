'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useSignova } from '@/context/SignovaContext';
import { SignovaLogo } from '@/components/shared/SignovaLogo';

export type PublicDocSlug = 'about' | 'help' | 'ai-limitations' | 'privacy' | 'terms';

const TABS: Array<{ id: PublicDocSlug; href: string; label: string }> = [
  { id: 'about', href: '/tentang', label: 'Tentang Signova' },
  { id: 'help', href: '/bantuan', label: 'Pusat Bantuan' },
  { id: 'ai-limitations', href: '/keterbatasan-ai', label: 'Keterbatasan AI' },
  { id: 'privacy', href: '/privasi', label: 'Kebijakan Privasi' },
  { id: 'terms', href: '/ketentuan', label: 'Ketentuan Layanan' },
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const PublicInfoPage: React.FC<{ active: PublicDocSlug }> = ({ active }) => {
  const router = useRouter();
  const { user } = useSignova();
  const [leaveMode, setLeaveMode] = useState<'none' | 'tab' | 'page'>('none');
  const pendingHrefRef = useRef<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    TABS.forEach((t) => router.prefetch(t.href));
    router.prefetch('/');
    router.prefetch('/communicate');
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [router]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLeaveMode('none');
    pendingHrefRef.current = null;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [active]);

  const flushPendingNavigation = () => {
    const href = pendingHrefRef.current;
    if (!href) return;
    pendingHrefRef.current = null;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    router.push(href);
  };

  const startLeaveTransition = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    mode: 'tab' | 'page'
  ) => {
    const prefersReduced =
      user.reducedMotion ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced) return;

    e.preventDefault();
    if (leaveMode !== 'none') return;
    pendingHrefRef.current = href;
    setLeaveMode(mode);
    timerRef.current = window.setTimeout(flushPendingNavigation, 440);
  };

  const handleTabClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    tab: { id: PublicDocSlug; href: string }
  ) => {
    if (tab.id === active) {
      e.preventDefault();
      return;
    }
    startLeaveTransition(e, tab.href, 'tab');
  };

  const isLeavingPage = leaveMode === 'page';
  const isLeavingTab = leaveMode === 'tab';

  return (
    <MotionConfig reducedMotion={user.reducedMotion ? 'always' : 'user'}>
      <div className="min-h-screen bg-[#F8F7F4] text-[#141414]">
        <header className="border-b border-[#E7E5E0] bg-[#F8F7F4]/95 sticky top-0 z-30 backdrop-blur-md">
          <div className="max-w-[1160px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
            <SignovaLogo size="sm" href="/" />
            <div className="flex items-center gap-3">
              <Link
                href="/"
                onClick={(e) => startLeaveTransition(e, '/', 'page')}
                className="signova-btn-luminous-light inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full bg-white border border-[#E7E5E0] text-xs font-medium text-[#141414]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Beranda
              </Link>
              <Link
                href="/communicate"
                onClick={(e) => startLeaveTransition(e, '/communicate', 'page')}
                className="signova-btn-luminous inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-full bg-[#141414] text-white text-xs font-medium"
              >
                Buka Aplikasi
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        <motion.main
          initial={{ opacity: 0, filter: 'blur(12px)', y: 12, scale: 0.988 }}
          animate={
            isLeavingPage
              ? { opacity: 0, filter: 'blur(12px)', y: 12, scale: 0.988 }
              : { opacity: 1, filter: 'blur(0px)', y: 0, scale: 1 }
          }
          transition={{ duration: isLeavingPage ? 0.36 : 0.48, ease: EASE_OUT }}
          onAnimationComplete={() => {
            if (isLeavingPage) flushPendingNavigation();
          }}
          className="max-w-[1000px] mx-auto px-5 sm:px-8 py-12 sm:py-16"
        >
          <nav aria-label="Halaman Informasi" className="flex flex-wrap gap-2 pb-8 border-b border-[#E7E5E0]">
            {TABS.map((t) => (
              <Link
                key={t.id}
                href={t.href}
                onClick={(e) => handleTabClick(e, t)}
                className={`signova-nav-pour px-4 py-2 min-h-[38px] inline-flex items-center rounded-full text-xs font-medium ${
                  active === t.id
                    ? 'signova-nav-pour-dark bg-[#141414] text-white'
                    : 'bg-white border border-[#858580] text-[#141414]'
                }`}
              >
                {t.label}
              </Link>
            ))}
          </nav>

          <motion.div
            key={active}
            initial={{ opacity: 0, filter: 'blur(12px)', y: 12, scale: 0.988 }}
            animate={
              isLeavingTab
                ? { opacity: 0, filter: 'blur(12px)', y: 12, scale: 0.988 }
                : { opacity: 1, filter: 'blur(0px)', y: 0, scale: 1 }
            }
            transition={{ duration: isLeavingTab ? 0.36 : 0.48, ease: EASE_OUT }}
            onAnimationComplete={() => {
              if (isLeavingTab) flushPendingNavigation();
            }}
          >

        {active === 'about' && (
          <article className="mt-10 space-y-6">
            <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
              Tentang Produk : Signova v1.2
            </span>
            <h1 className="font-serif text-[40px] sm:text-[56px] leading-[1.04]">
              Teknologi komunikasi inklusif yang menempatkan manusia di pusatnya.
            </h1>
            <p className="text-base text-[#343432] leading-relaxed">
              Signova adalah platform web responsif untuk komunikasi dua arah, penemuan kosakata
              visual, pembelajaran adaptif, dan pengelolaan referensi Bahasa Isyarat Indonesia
              (BISINDO) bersama komunitas.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <section className="p-6 bg-white rounded-2xl border border-[#E7E5E0]">
                <h2 className="text-base font-semibold">Fokus BISINDO Lintas Wilayah</h2>
                <p className="text-sm text-[#595955] mt-2 leading-relaxed">
                  Signova berfokus pada Bahasa Isyarat Indonesia (BISINDO) secara umum di seluruh
                  Indonesia tanpa menjadikan satu daerah tertentu sebagai standar tunggal. Variasi
                  wilayah disajikan sebagai informasi referensi opsional.
                </p>
              </section>
              <section className="p-6 bg-white rounded-2xl border border-[#E7E5E0]">
                <h2 className="text-base font-semibold">Alat Bantu, Bukan Pengganti Juru Bahasa</h2>
                <p className="text-sm text-[#595955] mt-2 leading-relaxed">
                  Untuk situasi hukum, medis kritis, atau forum resmi berskala besar, juru bahasa
                  isyarat profesional tetap tidak tergantikan. Signova membantu komunikasi harian dan
                  pembelajaran mandiri.
                </p>
              </section>
            </div>
          </article>
        )}

        {active === 'help' && (
          <article className="mt-10 space-y-6">
            <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
              Panduan Penggunaan
            </span>
            <h1 className="font-serif text-[40px] sm:text-[52px] leading-[1.06]">
              Pusat Bantuan Signova
            </h1>
            <div className="space-y-4">
              {[
                {
                  q: 'Bagaimana cara menggunakan Signova Communicate dengan baik?',
                  a: 'Pastikan wajah, bahu, dan kedua tangan terlihat jelas di dalam bingkai kamera dengan pencahayaan depan yang merata. Peragakan satu isyarat terisolasi, periksa kandidat yang muncul, konfirmasi token pada Sentence Builder, lalu pastikan kalimat akhir sebelum dibacakan atau dikirim.',
                },
                {
                  q: 'Mengapa tombol Kamera menampilkan Mode Demonstrasi atau Model Belum Tersedia?',
                  a: 'Apabila perangkat Anda tidak mengizinkan akses webcam atau bobot model terlatih belum dipublikasikan, Signova menampilkan status tersebut secara jujur. Anda dapat memakai input teks manual, kamus teks, atau mengaktifkan Mode Demonstrasi terlabeli.',
                },
                {
                  q: 'Apakah saya harus memilih kota atau wilayah tertentu?',
                  a: 'Tidak. Seluruh fitur bekerja dengan cakupan umum secara default (Semua Wilayah). Pilihan wilayah pada kamus atau kontribusi bersifat opsional untuk memperkaya dokumentasi variasi.',
                },
              ].map((item, idx) => (
                <section key={idx} className="p-6 bg-white rounded-2xl border border-[#E7E5E0]">
                  <h2 className="text-base font-semibold text-[#141414]">{item.q}</h2>
                  <p className="text-sm text-[#343432] mt-2 leading-relaxed">{item.a}</p>
                </section>
              ))}
            </div>
          </article>
        )}

        {active === 'ai-limitations' && (
          <article className="mt-10 space-y-6">
            <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
              Transparansi Teknologi Asistif
            </span>
            <h1 className="font-serif text-[40px] sm:text-[52px] leading-[1.06]">
              Keterbatasan AI dan Prinsip Keamanan
            </h1>
            <div className="p-6 bg-white rounded-2xl border border-[#E7E5E0] space-y-4 text-sm text-[#343432] leading-relaxed">
              <p>
                1. <strong>Bukan Pengenalan Kosakata Terbuka Tanpa Batas:</strong> Cakupan model AI
                ditentukan secara ketat oleh kosakata, variasi isyarat, dan dataset terverifikasi
                yang telah melalui pelatihan dan evaluasi independen penutur (signer-independent).
              </p>
              <p>
                2. <strong>Isyarat Tidak Dikenali:</strong> Apabila gerakan berada di luar cakupan
                model atau kualitas pelacakan rendah, sistem akan menampilkan pesan jujur beserta
                pilihan ulangi, pencarian referensi, atau input teks manual.
              </p>
              <p>
                3. <strong>Validasi Linguistik oleh Manusia:</strong> Pemeriksaan teknis video pada
                Signova Community hanya menilai kualitas visual dan landmark, bukan kebenaran
                bahasa. Keputusan akhir tetap dilakukan oleh Validator Bahasa manusia.
              </p>
              <p>
                4. <strong>Kendali Penuh Pengguna:</strong> Penyusun kalimat dan konteks hanya
                memberikan saran terstruktur. Tidak ada pengiriman pesan atau suara otomatis tanpa
                konfirmasi pengguna.
              </p>
            </div>
          </article>
        )}

        {active === 'privacy' && (
          <article className="mt-10 space-y-6">
            <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
              Privasi & Perlindungan Data
            </span>
            <h1 className="font-serif text-[40px] sm:text-[52px] leading-[1.06]">Kebijakan Privasi</h1>
            <div className="p-6 bg-white rounded-2xl border border-[#E7E5E0] space-y-4 text-sm text-[#343432] leading-relaxed">
              <p>
                <strong>Tidak Ada Perekaman Kamera Default:</strong> Aliran video kamera pada
                Communicate, Coach, dan Lens diproses sementara di peramban untuk ekstraksi titik
                tangan dan postur, tanpa disimpan ke server secara otomatis.
              </p>
              <p>
                <strong>Tanpa Identifikasi Wajah & Tanpa Pelacakan Lokasi GPS:</strong> Signova
                tidak melakukan pengenalan identitas wajah dan tidak meminta koordinat lokasi rumah
                atau GPS pengguna.
              </p>
              <p>
                <strong>Riwayat Percakapan Bersifat Opt-In:</strong> Ruang percakapan dua arah tidak
                menyimpan transkrip permanen secara bawaan kecuali seluruh pihak memberikan
                persetujuan eksplisit.
              </p>
              <p>
                <strong>Persetujuan Kontribusi Terpisah:</strong> Kontributor memilih secara
                independen antara persetujuan publikasi kamus referensi dan persetujuan opsional
                pelatihan model AI.
              </p>
            </div>
          </article>
        )}

        {active === 'terms' && (
          <article className="mt-10 space-y-6">
            <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
              Ketentuan Penggunaan Layanan
            </span>
            <h1 className="font-serif text-[40px] sm:text-[52px] leading-[1.06]">
              Ketentuan Layanan
            </h1>
            <div className="p-6 bg-white rounded-2xl border border-[#E7E5E0] space-y-4 text-sm text-[#343432] leading-relaxed">
              <p>
                Dengan menggunakan Signova, Anda memahami bahwa platform ini merupakan teknologi
                asistif untuk membantu komunikasi, pencarian kamus, dan pembelajaran BISINDO.
              </p>
              <p>
                Kontribusi video yang diunggah ke Signova Community harus merupakan rekaman sah
                dengan atribusi sumber yang jujur serta menghormati privasi dan martabat penutur
                isyarat.
              </p>
              <p>
                Pengguna dapat meminta penarikan data pribadi dan penghentian persetujuan dataset
                melalui halaman Pengaturan, dengan memahami keterbatasan teknis penarikan terhadap
                bobot model yang telah selesai dilatih sebelumnya.
              </p>
            </div>
          </article>
        )}
          </motion.div>
        </motion.main>
      </div>
    </MotionConfig>
  );
};
