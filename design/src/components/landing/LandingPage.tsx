import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  GraduationCap,
  Menu,
  MessageSquare,
  Play,
  Search,
  Shield,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { useSignova } from '../../context/SignovaContext';
import { SignovaLogo } from '../shared/SignovaLogo';

export const LandingPage: React.FC = () => {
  const {
    setView,
    setAuthStep,
    openAppModule,
    setLensTab,
  } = useSignova();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewConfirmed, setPreviewConfirmed] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const speakDemoSentence = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance('Saya ingin belajar.');
      utterance.lang = 'id-ID';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#141414] selection:bg-[#E5EAAE] selection:text-[#141414]">
      {/* ================= TOP NAVIGATION ================= */}
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/90 backdrop-blur-md border-b border-transparent">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 h-20 flex items-center justify-between">
          <SignovaLogo size="md" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

          {/* Center Floating Pill Nav (Editorial Reference Aesthetic) */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-1 bg-white/85 border border-[#E7E5E0] rounded-full p-1.5 shadow-[0_2px_10px_rgba(20,20,20,0.03)]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('fitur-communicate')}
              className="px-4 py-1.5 rounded-full text-[13.5px] font-medium text-[#343432] hover:text-[#141414] hover:bg-[#F8F7F4] transition"
            >
              Fitur
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('cara-kerja')}
              className="px-4 py-1.5 rounded-full text-[13.5px] font-medium text-[#343432] hover:text-[#141414] hover:bg-[#F8F7F4] transition"
            >
              Cara Kerja
            </button>
            <button
              type="button"
              onClick={() => {
                setLensTab('dictionary');
                openAppModule('lens');
              }}
              className="px-4 py-1.5 rounded-full text-[13.5px] font-medium text-[#343432] hover:text-[#141414] hover:bg-[#F8F7F4] transition"
            >
              Kamus BISINDO
            </button>
            <button
              type="button"
              onClick={() => setView('about')}
              className="px-4 py-1.5 rounded-full text-[13.5px] font-medium text-[#343432] hover:text-[#141414] hover:bg-[#F8F7F4] transition"
            >
              Tentang
            </button>
          </nav>

          {/* Right Auth & Black Pill CTA */}
          <div className="hidden md:flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setAuthStep('login');
                setView('auth');
              }}
              className="text-sm font-medium text-[#343432] hover:text-[#141414] px-2 py-1.5 transition"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthStep('register');
                setView('auth');
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#141414] text-white text-[13.5px] font-medium hover:bg-[#2A2A28] transition shadow-[0_4px_14px_rgba(20,20,20,0.12)]"
            >
              Mulai Sekarang
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-full border border-[#E7E5E0] bg-white text-[#141414]"
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-[#E7E5E0] px-5 py-5 space-y-3">
            <button
              type="button"
              onClick={() => scrollToSection('fitur-communicate')}
              className="block w-full text-left py-2 text-sm font-medium text-[#141414]"
            >
              Fitur
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('cara-kerja')}
              className="block w-full text-left py-2 text-sm font-medium text-[#141414]"
            >
              Cara Kerja
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setLensTab('dictionary');
                openAppModule('lens');
              }}
              className="block w-full text-left py-2 text-sm font-medium text-[#141414]"
            >
              Kamus BISINDO
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setView('about');
              }}
              className="block w-full text-left py-2 text-sm font-medium text-[#141414]"
            >
              Tentang
            </button>
            <div className="pt-3 border-t border-[#E7E5E0] flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthStep('login');
                  setView('auth');
                }}
                className="flex-1 py-2.5 rounded-full border border-[#E7E5E0] text-sm font-medium"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAppModule('communicate');
                }}
                className="flex-1 py-2.5 rounded-full bg-[#141414] text-white text-sm font-medium"
              >
                Mulai Sekarang
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ================= HERO — FLAGSHIP EDITORIAL COMPOSITION ================= */}
      <section className="relative pt-5 sm:pt-8 lg:pt-10 overflow-hidden border-b border-[#E7E5E0]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 relative">
          {/* Subtle Editorial Circular Seal (Right Upper Corner — Inspired by Reference) */}
          <div
            className="hidden md:flex items-center justify-center absolute right-6 lg:right-12 top-2 lg:top-4 w-20 h-20 lg:w-24 lg:h-24 pointer-events-none select-none"
            aria-hidden="true"
          >
            <svg viewBox="0 0 100 100" className="w-full h-full animate-editorial-seal">
              <defs>
                <path
                  id="sealCirclePath"
                  d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                />
              </defs>
              <text
                fill="#343432"
                fontSize="7.4"
                fontWeight="600"
                letterSpacing="2.4"
              >
                <textPath href="#sealCirclePath">
                  KOMUNIKASI INKLUSIF • BISINDO •
                </textPath>
              </text>
            </svg>
            {/* Crisp 4-point editorial star */}
            <svg viewBox="0 0 24 24" className="w-4 h-4 absolute text-[#141414]" fill="currentColor">
              <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
            </svg>
          </div>

          {/* Centered Expressive Serif Headline */}
          <div className="max-w-[780px] mx-auto text-center relative z-20">
            <h1 className="font-serif text-[#141414] text-[52px] sm:text-[74px] lg:text-[92px] leading-[0.96] tracking-[-0.025em]">
              <span className="block font-normal">Setiap isyarat,</span>
              <span className="block italic font-normal mt-1">sebuah koneksi.</span>
            </h1>

            <p className="mt-4 sm:mt-5 text-[15px] sm:text-[16px] leading-[1.6] text-[#747470] max-w-[540px] mx-auto font-normal">
              Kenali bahasa isyarat, sampaikan pesan, dan temukan cara baru untuk berkomunikasi melalui teknologi yang lebih inklusif.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => openAppModule('communicate')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#141414] text-white text-sm font-medium hover:bg-[#2A2A28] transition shadow-[0_8px_24px_rgba(20,20,20,0.14)]"
              >
                Mulai Berkomunikasi
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('cara-kerja')}
                className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-white border border-[#E7E5E0] text-[#141414] text-sm font-medium hover:bg-[#F3F1EC] transition"
              >
                <span className="w-5 h-5 rounded-full bg-[#141414] text-white inline-flex items-center justify-center">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </span>
                Lihat Cara Kerja
              </button>
            </div>
          </div>

          {/* Central Portrait + Thin Curved Connectors + Floating Contextual UI Elements */}
          <div className="relative mt-2 sm:mt-3 lg:mt-1 min-h-[340px] md:min-h-[415px] lg:min-h-[465px] flex flex-col items-center justify-end">
            {/* Thin Curved Editorial Connector Lines (Tablet & Desktop) */}
            <svg
              viewBox="0 0 1240 480"
              fill="none"
              aria-hidden="true"
              className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
            >
              {/* Left outer connector from Voice Output card curving gently toward center */}
              <path
                d="M 185 185 C 215 310, 325 345, 445 315"
                stroke="#D8D5CD"
                strokeWidth="1.15"
              />
              {/* Right outer connector curving from center to Coach card */}
              <path
                d="M 795 320 C 915 350, 1020 315, 1055 205"
                stroke="#D8D5CD"
                strokeWidth="1.15"
              />
              {/* Subtle orbital arc behind portrait shoulders */}
              <path
                d="M 380 250 C 440 190, 800 190, 860 250"
                stroke="#E4E1D9"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
            </svg>

            {/* FLOATING ELEMENT 2 — Voice Output (Left Outer Editorial Card) */}
            <div className="hidden md:block absolute left-0 lg:left-6 xl:left-12 top-2 lg:top-6 z-20 w-[192px] lg:w-[228px] bg-white/95 border border-[#E7E5E0] rounded-2xl p-3 lg:p-4 shadow-[0_14px_34px_rgba(20,20,20,0.06)] -rotate-2">
              <div className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0] flex items-center justify-center mb-2.5">
                {/* Minimal waveform */}
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#141414]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="4" y1="12" x2="4" y2="12.01" />
                  <line x1="8" y1="8" x2="8" y2="16" />
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="16" y1="9" x2="16" y2="15" />
                  <line x1="20" y1="12" x2="20" y2="12.01" />
                </svg>
              </div>
              <div className="text-[13px] lg:text-[14px] font-semibold text-[#141414] leading-snug">
                Pesan siap dibacakan
              </div>
              <p className="text-[11px] lg:text-[12px] text-[#747470] mt-1 leading-relaxed">
                Keluaran suara hanya diputar setelah kalimat Anda dikonfirmasi.
              </p>
            </div>

            {/* FLOATING ELEMENT 1 — Communicate (Left Near Portrait, Soft Lime Accent) */}
            <div className="hidden md:block absolute left-[15%] lg:left-[22%] xl:left-[25%] top-[185px] lg:top-[136px] z-30 w-[188px] lg:w-[215px] bg-white/95 backdrop-blur-xs border border-[#E7E5E0] rounded-2xl p-3 lg:p-3.5 shadow-[0_12px_28px_rgba(20,20,20,0.07)] -rotate-1">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] lg:text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#E5EAAE] text-[#141414]">
                  <MessageSquare className="w-3 h-3" />
                  Isyarat dikenali
                </span>
                <span className="text-[10px] font-mono text-[#747470]">Demo</span>
              </div>
              <div className="text-[15px] lg:text-[16px] font-semibold text-[#141414] tracking-tight">
                “Terima kasih”
              </div>
              <div className="text-[10.5px] lg:text-[11px] text-[#747470] mt-0.5">
                Ilustrasi kandidat pengenalan terisolasi
              </div>
            </div>

            {/* FLOATING ELEMENT 3 — Lens (Right Near Portrait, Soft Lavender Accent) */}
            <div className="hidden md:block absolute right-[14%] lg:right-[21%] xl:right-[24%] top-[205px] lg:top-[172px] z-30 w-[196px] lg:w-[224px] bg-white/95 backdrop-blur-xs border border-[#E7E5E0] rounded-2xl p-3 lg:p-3.5 shadow-[0_12px_28px_rgba(20,20,20,0.07)] rotate-1">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-6 h-6 rounded-md bg-[#DCD3F4] text-[#141414] inline-flex items-center justify-center">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <span className="text-[12px] lg:text-[13px] font-semibold text-[#141414]">
                  Cari melalui isyarat
                </span>
              </div>
              <div className="p-2 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0] flex items-center justify-between text-[10.5px] lg:text-[11px]">
                <span className="text-[#343432] font-medium">Kandidat: BELAJAR</span>
                <span className="font-mono text-[#747470]">Ref Video</span>
              </div>
            </div>

            {/* FLOATING ELEMENT 4 — Coach (Right Outer Editorial Card, Soft Peach Accent) */}
            <div className="hidden md:block absolute right-0 lg:right-6 xl:right-12 top-4 lg:top-10 z-20 w-[196px] lg:w-[232px] bg-white/95 border border-[#E7E5E0] rounded-2xl p-3 lg:p-4 shadow-[0_14px_34px_rgba(20,20,20,0.06)] rotate-2">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-7 h-7 rounded-lg bg-[#F6D8BE] text-[#141414] inline-flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </span>
                <span className="text-[10.5px] font-mono uppercase tracking-wider text-[#747470]">
                  Signova Coach
                </span>
              </div>
              <div className="text-[13px] lg:text-[14px] font-semibold text-[#141414] leading-snug">
                Latihan interaktif
              </div>
              <p className="text-[11px] lg:text-[12px] text-[#747470] mt-1 leading-relaxed">
                Perhatikan orientasi & arah gerakan melalui perbandingan video referensi.
              </p>
            </div>

            {/* CENTRAL MONOCHROMATIC HUMAN PHOTOGRAPH — Seamlessly Blended into Warm Ivory */}
            <div className="relative z-10 w-[290px] sm:w-[360px] md:w-[390px] lg:w-[465px] mx-auto select-none pointer-events-none">
              <img
                src="/images/hero-portrait.png"
                alt="Potret editorial monokromatik ekspresi manusia yang tenang dan inklusif"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 68% 88% at 50% 66%, #000 56%, transparent 94%)',
                  maskImage:
                    'radial-gradient(ellipse 68% 88% at 50% 66%, #000 56%, transparent 94%)',
                }}
                className="w-full h-auto object-contain mix-blend-multiply brightness-[1.045] contrast-[1.08] block"
              />
            </div>

            {/* Editorial Side Notes (Bottom Left & Bottom Right — Zero Fake User Statistics) */}
            <div className="hidden md:block absolute left-0 bottom-6 lg:bottom-8 max-w-[185px] lg:max-w-[230px]">
              <div className="w-6 h-[1px] bg-[#747470] mb-2.5" />
              <p className="text-[12px] lg:text-[13px] font-medium text-[#343432] leading-relaxed">
                Bahasa berbeda. Kesempatan tetap sama.
              </p>
              <p className="text-[11px] text-[#747470] mt-0.5">
                Berfokus pada Bahasa Isyarat Indonesia (BISINDO) lintas wilayah.
              </p>
            </div>

            <div className="hidden md:block absolute right-0 bottom-6 lg:bottom-8 text-right max-w-[180px] lg:max-w-[210px]">
              <div className="flex items-center justify-end gap-2 mb-2">
                <span className="w-5 h-[1px] bg-[#747470]" />
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#141414]" fill="currentColor">
                  <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10L12 2Z" />
                </svg>
              </div>
              <p className="text-[12px] lg:text-[13px] font-medium text-[#343432] leading-relaxed">
                Dari isyarat menjadi percakapan.
              </p>
            </div>
          </div>

          {/* Mobile Simplified Floating Capability Strip (Visible on < md so mobile stays clean & uncrowded) */}
          <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-3 pb-8 pt-4">
            <div className="bg-white border border-[#E7E5E0] rounded-xl p-3.5 flex items-start gap-3">
              <span className="w-7 h-7 rounded-lg bg-[#E5EAAE] text-[#141414] inline-flex items-center justify-center shrink-0 mt-0.5">
                <MessageSquare className="w-3.5 h-3.5" />
              </span>
              <div>
                <div className="text-xs font-semibold">Isyarat dikenali: “Terima kasih”</div>
                <div className="text-[11px] text-[#747470]">Contoh demonstrasi pengenalan & suara</div>
              </div>
            </div>
            <div className="bg-white border border-[#E7E5E0] rounded-xl p-3.5 flex items-start gap-3">
              <span className="w-7 h-7 rounded-lg bg-[#DCD3F4] text-[#141414] inline-flex items-center justify-center shrink-0 mt-0.5">
                <Search className="w-3.5 h-3.5" />
              </span>
              <div>
                <div className="text-xs font-semibold">Cari melalui isyarat & latihan Coach</div>
                <div className="text-[11px] text-[#747470]">Referensi video BISINDO terstruktur</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 1 — PRODUCT PURPOSE ================= */}
      <section className="py-20 lg:py-28 border-b border-[#E7E5E0]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6">
            <span className="text-xs font-mono uppercase tracking-[0.12em] text-[#747470]">
              01 / Tujuan Produk
            </span>
            <h2 className="font-serif text-[40px] sm:text-[52px] lg:text-[60px] leading-[1.04] tracking-[-0.02em] mt-4 text-[#141414]">
              Bahasa berbeda.{' '}
              <span className="italic">Kesempatan berkomunikasi tetap sama.</span>
            </h2>
            <p className="mt-6 text-[15.5px] leading-[1.75] text-[#343432]">
              Signova dirancang sebagai jembatan komunikasi berbantuan AI antara penutur Bahasa Isyarat Indonesia (BISINDO) dan masyarakat luas yang belum mengenal bahasa isyarat—baik dalam percakapan harian, lingkungan belajar, maupun loket pelayanan publik.
            </p>
            <p className="mt-4 text-[14.5px] leading-[1.7] text-[#747470]">
              Kami menempatkan otonomi pengguna sebagai pusat pengalaman: setiap hasil pengenalan bersifat kandidat yang Anda periksa dan konfirmasi sendiri. Signova mendampingi interaksi sehari-hari dan tidak menggantikan peran juru bahasa isyarat profesional pada konteks krusial.
            </p>
          </div>

          <div className="lg:col-span-6">
            <figure className="bg-white p-3 sm:p-4 rounded-2xl border border-[#E7E5E0] shadow-[0_10px_30px_rgba(20,20,20,0.04)]">
              <img
                src="/images/purpose-dialogue.png"
                alt="Dua orang dewasa muda Indonesia berdialog dengan tenang di ruang arsitektural terang"
                className="w-full aspect-[4/3] object-cover rounded-xl grayscale contrast-105"
              />
              <figcaption className="pt-3 px-1 flex items-center justify-between text-xs text-[#747470]">
                <span>Komunikasi setara berbasis kendali penuh pengguna</span>
                <span className="font-mono">BISINDO • INDONESIA</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ================= SECTION 2 — COMMUNICATE ================= */}
      <section id="fitur-communicate" className="py-20 lg:py-28 border-b border-[#E7E5E0]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5EAAE] text-[#141414] text-xs font-semibold">
                Signova Communicate
              </span>
              <h2 className="font-serif text-[38px] sm:text-[50px] lg:text-[58px] leading-[1.05] mt-4">
                Isyarat menjadi pesan.{' '}
                <span className="italic">Pesan menjadi percakapan.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openAppModule('communicate')}
              className="self-start lg:self-end inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141414] text-white text-sm font-medium hover:bg-[#2A2A28] transition"
            >
              Buka Ruang Communicate
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Realistic Interactive Workspace Preview */}
          <div className="bg-white border border-[#E7E5E0] rounded-2xl p-5 sm:p-7 shadow-[0_12px_36px_rgba(20,20,20,0.04)] grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Camera Input Preview */}
            <div className="lg:col-span-6 bg-[#141414] rounded-xl p-5 text-[#F8F7F4] flex flex-col justify-between min-h-[290px]">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E5EAAE] text-[#141414] font-semibold">
                  Pratinjau Input Kamera
                </span>
                <span className="font-mono text-[#A6A49E]">Konteks: Pendidikan</span>
              </div>

              <div className="my-6 border border-dashed border-white/20 rounded-xl p-6 text-center">
                <div className="text-xs font-mono text-[#E5EAAE] mb-1">
                  TANGKAPAN ISYARAT TERISOLASI #3 (CONTOH DEMONSTRASI)
                </div>
                <div className="text-2xl font-semibold">Kandidat Utama: BELAJAR</div>
                <p className="text-xs text-[#A6A49E] mt-1.5">
                  Alternatif kandidat: ULANG • BACA — menunggu konfirmasi pengguna
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#A6A49E]">
                <span>Privasi: Pemrosesan tanpa rekaman permanen</span>
                <span className="font-mono">1 isyarat / capture</span>
              </div>
            </div>

            {/* Confirmation, Sentence Builder & Speech Output */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-4">
              <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                <div className="text-xs font-medium text-[#747470] mb-2">
                  Token Pengenalan Asli (Dapat Diedit)
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {['SAYA', 'INGIN', 'BELAJAR'].map((tok) => (
                    <span
                      key={tok}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#E7E5E0] font-mono text-xs font-medium text-[#141414]"
                    >
                      {tok}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#E7E5E0]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-[#343432]">
                    Saran AI Smart Sentence Builder
                  </span>
                  <span className="text-[11px] font-mono text-[#747470]">
                    Wajib konfirmasi sebelum kirim/suara
                  </span>
                </div>
                <div className="text-xl font-semibold text-[#141414]">
                  “Saya ingin belajar.”
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPreviewConfirmed(true)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition ${
                      previewConfirmed
                        ? 'bg-[#16805B] text-white'
                        : 'bg-[#141414] text-white hover:bg-[#2A2A28]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {previewConfirmed ? 'Pesan Terkonfirmasi' : 'Konfirmasi Kalimat'}
                  </button>

                  <button
                    type="button"
                    disabled={!previewConfirmed}
                    onClick={speakDemoSentence}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium text-[#141414] hover:bg-[#F8F7F4] disabled:opacity-45 transition"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Bacakan Suara
                  </button>
                </div>
              </div>

              <div className="text-xs text-[#747470] flex items-center justify-between px-1">
                <span>Mendukung percakapan 1 perangkat maupun ruang percakapan 2 perangkat.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 3 — COACH ================= */}
      <section className="py-20 lg:py-28 border-b border-[#E7E5E0]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F6D8BE] text-[#141414] text-xs font-semibold">
              Signova Coach
            </span>
            <h2 className="font-serif text-[38px] sm:text-[48px] lg:text-[54px] leading-[1.06] mt-4">
              Belajar melalui gerakan,{' '}
              <span className="italic">berkembang melalui latihan.</span>
            </h2>
            <p className="mt-5 text-[15px] leading-[1.7] text-[#343432]">
              Bandingkan gerakan Anda berdampingan dengan video referensi terverifikasi. Dapatkan catatan umpan balik yang ringkas mengenai bentuk tangan, orientasi, serta urutan gerakan—disertai jadwal pengulangan berjarak (spaced repetition) yang adaptif.
            </p>
            <button
              type="button"
              onClick={() => openAppModule('coach')}
              className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141414] text-white text-sm font-medium hover:bg-[#2A2A28] transition"
            >
              Mulai Latihan di Coach
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E7E5E0] rounded-2xl p-5 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#191A1C] text-[#F8F7F4] p-4 flex flex-col justify-between min-h-[190px]">
                <span className="text-[11px] font-mono text-[#F6D8BE]">VIDEO REFERENSI</span>
                <div>
                  <div className="text-lg font-semibold">Isyarat: BELAJAR</div>
                  <p className="text-xs text-[#A6A49E] mt-1">
                    Tahap 2/3: Tangan dominan bergerak dari telapak bawah menuju dahi.
                  </p>
                </div>
                <span className="text-[11px] text-[#A7F3D0]">Terverifikasi Manusia</span>
              </div>

              <div className="rounded-xl bg-[#242527] text-[#F8F7F4] p-4 flex flex-col justify-between min-h-[190px]">
                <span className="text-[11px] font-mono text-[#E7E5E0]">KAMERA LATIHAN ANDA</span>
                <div className="border border-dashed border-white/20 rounded-lg p-3 text-xs text-[#E7E5E0]">
                  Panduan perbandingan visual berdampingan secara langsung.
                </div>
                <span className="text-[11px] text-[#A6A49E]">Tanpa skor arbitrer yang menghakimi</span>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#141414]">
                  Umpan Balik Gerakan Terstruktur
                </div>
                <p className="text-xs text-[#747470] mt-0.5">
                  “Perhatikan kembali orientasi telapak tangan pada video referensi sebelum menyentuh area dahi.”
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#F6D8BE] text-[#141414] text-xs font-medium shrink-0">
                Rekomendasi: Ulang Hari Ini
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 4 — LENS ================= */}
      <section className="py-20 lg:py-28 border-b border-[#E7E5E0]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1 bg-white border border-[#E7E5E0] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7E5E0]">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#141414]" />
                <span className="text-sm font-semibold">Pencarian Visual Kandidat Teratas (Top-k)</span>
              </div>
              <span className="text-xs font-mono text-[#747470]">Semua Wilayah</span>
            </div>

            <div className="mt-4 space-y-3">
              {[
                { gloss: 'TERIMA KASIH', region: 'Umum (Lintas Wilayah)', note: 'Kandidat referensi #1 • 2 variasi tersedia' },
                { gloss: 'MAAF', region: 'Umum (Lintas Wilayah)', note: 'Kandidat referensi #2 • Ungkapan sopan santun' },
                { gloss: 'SELAMAT PAGI', region: 'Termasuk variasi Jawa Barat', note: 'Kandidat referensi #3 • Sapaan pembuka' },
              ].map((item, idx) => (
                <div
                  key={item.gloss}
                  className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#DCD3F4] text-[#141414] font-medium">
                        #{idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-[#141414]">{item.gloss}</span>
                      <span className="text-xs text-[#747470]">• {item.region}</span>
                    </div>
                    <p className="text-xs text-[#747470] mt-1">{item.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLensTab('visual-search');
                      openAppModule('lens');
                    }}
                    className="text-xs font-semibold text-[#141414] underline underline-offset-4"
                  >
                    Bandingkan Referensi
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 order-1 lg:order-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DCD3F4] text-[#141414] text-xs font-semibold">
              Signova Lens
            </span>
            <h2 className="font-serif text-[38px] sm:text-[48px] lg:text-[54px] leading-[1.06] mt-4">
              Temukan makna di balik{' '}
              <span className="italic">setiap isyarat.</span>
            </h2>
            <p className="mt-5 text-[15px] leading-[1.7] text-[#343432]">
              Pernah melihat sebuah isyarat namun belum mengetahui kosakatanya? Peragakan ulang di depan kamera untuk menelusuri kandidat video referensi yang paling mendekati, atau telusuri kamus BISINDO berdasarkan kata, kategori, dan variasi wilayah opsional.
            </p>
            <button
              type="button"
              onClick={() => openAppModule('lens')}
              className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141414] text-white text-sm font-medium hover:bg-[#2A2A28] transition"
            >
              Jelajahi Signova Lens
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ================= SECTION 5 — COMMUNITY ================= */}
      <section className="py-20 lg:py-28 border-b border-[#E7E5E0]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D6E5F5] text-[#141414] text-xs font-semibold">
              Signova Community
            </span>
            <h2 className="font-serif text-[38px] sm:text-[48px] lg:text-[54px] leading-[1.06] mt-4">
              Bahasa tumbuh{' '}
              <span className="italic">bersama komunitas.</span>
            </h2>
            <p className="mt-5 text-[15px] leading-[1.7] text-[#343432]">
              Keragaman kosakata dan variasi daerah BISINDO di seluruh Indonesia didokumentasikan secara kolaboratif. Asisten Kualitas Dataset AI memeriksa kelayakan teknis video, sementara keputusan linguistik tetap berada di tangan validator manusia.
            </p>
            <button
              type="button"
              onClick={() => openAppModule('community')}
              className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141414] text-white text-sm font-medium hover:bg-[#2A2A28] transition"
            >
              Lihat Ruang Kontribusi
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E7E5E0] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7E5E0]">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#141414]" />
                <span className="text-sm font-semibold">Alur Pemeriksaan Teknis & Validasi Manusia</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D6E5F5] text-xs font-medium">
                Persetujuan Terpisah
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
              <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                <div className="text-[11px] font-mono text-[#747470]">TAHAP 01</div>
                <div className="text-sm font-semibold mt-1">Pemeriksaan Teknis Video</div>
                <p className="text-xs text-[#747470] mt-1">
                  Resolusi, pencahayaan, ketajaman, dan keterbacaan landmark tangan.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                <div className="text-[11px] font-mono text-[#747470]">TAHAP 02</div>
                <div className="text-sm font-semibold mt-1">Kendali Lisensi & Izin</div>
                <p className="text-xs text-[#747470] mt-1">
                  Izin publikasi kamus dipisahkan tegas dari izin dataset pelatihan AI.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                <div className="text-[11px] font-mono text-[#747470]">TAHAP 03</div>
                <div className="text-sm font-semibold mt-1">Validasi Linguistik</div>
                <p className="text-xs text-[#747470] mt-1">
                  Ditinjau validator bahasa tanpa menolak variasi daerah yang belum dikenal model.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 6 — HOW IT WORKS ================= */}
      <section id="cara-kerja" className="py-20 lg:py-28 border-b border-[#E7E5E0]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-14">
            <span className="text-xs font-mono uppercase tracking-[0.12em] text-[#747470]">
              Cara Kerja Komunikasi
            </span>
            <h2 className="font-serif text-[38px] sm:text-[50px] leading-[1.06] mt-3">
              Empat langkah terarah,{' '}
              <span className="italic">tanpa kehilangan kendali.</span>
            </h2>
          </div>

          {/* Editorial Structured Horizontal Timeline (No 4 oversized identical cards) */}
          <div className="border-t border-[#141414] grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#E7E5E0]">
            {[
              {
                num: '01',
                title: 'Aktifkan kamera',
                desc: 'Berikan izin kamera peramban saat dibutuhkan. Tidak ada perekaman otomatis di latar belakang.',
              },
              {
                num: '02',
                title: 'Peragakan isyarat',
                desc: 'Peragakan satu isyarat terisolasi per tangkapan di dalam ruang panduan yang jelas.',
              },
              {
                num: '03',
                title: 'Periksa hasil pengenalan',
                desc: 'Tinjau kandidat utama maupun alternatif, koreksi token, atau ketik manual kapan saja.',
              },
              {
                num: '04',
                title: 'Sampaikan pesan',
                desc: 'Konfirmasi kalimat akhir untuk ditampilkan sebagai teks, dibacakan suara, atau dikirim ke ruang percakapan.',
              },
            ].map((step) => (
              <div key={step.num} className="py-7 md:px-6 first:md:pl-0 last:md:pr-0">
                <span className="font-mono text-xs text-[#747470] block mb-4">{step.num}</span>
                <h3 className="text-lg font-semibold text-[#141414]">{step.title}</h3>
                <p className="text-sm text-[#747470] leading-relaxed mt-2">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SECTION 7 — RESPONSIBLE AI ================= */}
      <section className="py-20 lg:py-28 border-b border-[#E7E5E0]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#343432]">
              <Shield className="w-4 h-4" />
              AI yang Bertanggung Jawab
            </div>
            <h2 className="font-serif text-[38px] sm:text-[48px] leading-[1.06] mt-3">
              Teknologi yang membantu.{' '}
              <span className="italic">Kendali tetap milikmu.</span>
            </h2>
            <p className="mt-4 text-sm text-[#747470] leading-relaxed">
              Signova dibangun dengan keterbukaan penuh atas kemampuan dan batasan teknologi pengenalan visual saat ini.
            </p>
            <button
              type="button"
              onClick={() => setView('ai-limitations')}
              className="mt-6 text-sm font-semibold text-[#141414] underline underline-offset-4"
            >
              Pelajari Batasan AI Selengkapnya →
            </button>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
            {[
              {
                title: 'Privasi Kamera',
                body: 'Umpan kamera hanya diproses saat Anda mengaktifkannya, tanpa pengenalan identitas wajah dan tanpa penyimpanan rekaman diam-diam.',
              },
              {
                title: 'Ketidakpastian Prediksi & Konfirmasi',
                body: 'Prediksi model dapat keliru akibat pencahayaan atau sudut pandang. Setiap kalimat wajib dikonfirmasi pengguna sebelum dikirim atau disuarakan.',
              },
              {
                title: 'Cakupan Kosakata Terbatas',
                body: 'Signova saat ini mendukung pengenalan isyarat terisolasi pada kosakata yang terdaftar, bukan penerjemahan percakapan bebas tanpa batas.',
              },
              {
                title: 'Variasi Wilayah & Validasi Manusia',
                body: 'BISINDO memiliki kekayaan variasi daerah di Indonesia. Referensi kamus divalidasi oleh peninjau manusia, bukan diklaim sepihak oleh AI.',
              },
            ].map((item) => (
              <div key={item.title} className="border-t border-[#E7E5E0] pt-4">
                <div className="flex items-center gap-2 text-base font-semibold text-[#141414]">
                  <CheckCircle2 className="w-4 h-4 text-[#16805B] shrink-0" />
                  {item.title}
                </div>
                <p className="text-sm text-[#747470] leading-relaxed mt-2">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SECTION 8 — FINAL HIGH-CONTRAST EDITORIAL CTA ================= */}
      <section className="bg-[#141414] text-[#F8F7F4] py-24 lg:py-32">
        <div className="max-w-[960px] mx-auto px-5 sm:px-8 text-center">
          <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#A6A49E]">
            Signova — A New Way to Connect
          </span>
          <h2 className="font-serif text-[44px] sm:text-[64px] lg:text-[76px] leading-[1.02] mt-4">
            Percakapan berikutnya{' '}
            <span className="italic text-[#E5EAAE]">dimulai di sini.</span>
          </h2>
          <p className="mt-5 text-[15.5px] text-[#A6A49E] max-w-lg mx-auto leading-relaxed">
            Gunakan Signova secara langsung sebagai tamu untuk komunikasi dasar, atau buat akun untuk menyimpan progres belajar dan berkontribusi pada referensi komunitas.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => openAppModule('communicate')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#F8F7F4] text-[#141414] text-sm font-semibold hover:bg-white transition"
            >
              Mulai Menggunakan Signova
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setLensTab('dictionary');
                openAppModule('lens');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#343432] text-[#F8F7F4] text-sm font-medium hover:bg-[#222220] transition"
            >
              Jelajahi BISINDO
            </button>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-[#F8F7F4] border-t border-[#E7E5E0] py-14">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#E7E5E0]">
            <div className="md:col-span-5">
              <SignovaLogo size="md" showTagline />
              <p className="text-sm text-[#747470] mt-4 max-w-sm leading-relaxed">
                Platform komunikasi, penemuan referensi visual, dan pembelajaran interaktif Bahasa Isyarat Indonesia (BISINDO) berbantuan AI.
              </p>
            </div>

            <div className="md:col-span-3">
              <div className="text-xs font-mono uppercase tracking-wider text-[#747470] mb-3">
                Modul Produk
              </div>
              <ul className="space-y-2.5 text-sm text-[#343432]">
                <li>
                  <button type="button" onClick={() => openAppModule('communicate')} className="hover:text-[#141414]">
                    Communicate
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openAppModule('coach')} className="hover:text-[#141414]">
                    Coach
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openAppModule('lens')} className="hover:text-[#141414]">
                    Lens
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openAppModule('community')} className="hover:text-[#141414]">
                    Community
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <div className="text-xs font-mono uppercase tracking-wider text-[#747470] mb-3">
                Informasi & Kepercayaan
              </div>
              <ul className="space-y-2.5 text-sm text-[#343432]">
                <li>
                  <button type="button" onClick={() => setView('help')} className="hover:text-[#141414]">
                    Bantuan
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setView('about')} className="hover:text-[#141414]">
                    Tentang
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setView('privacy')} className="hover:text-[#141414]">
                    Privasi
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setView('terms')} className="hover:text-[#141414]">
                    Ketentuan
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setView('ai-limitations')} className="hover:text-[#141414]">
                    Keterbatasan AI
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#747470]">
            <span>Signova v1.2 — Prototipe Interaktif Web Responsif</span>
            <span>Alat bantu komunikasi inklusif; bukan pengganti juru bahasa isyarat profesional.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
