'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { motion, MotionConfig } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Menu,
  MessageSquare,
  Play,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { SignovaLogo } from '@/components/shared/SignovaLogo';
import { speakIndonesian } from '@/lib/indonesian-speech';

const SplitWords: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  const words = text.split(' ');
  return (
    <span className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
            <span className="signova-word inline-block will-change-transform">{word}</span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </span>
  );
};

export const LandingPage: React.FC = () => {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewConfirmed, setPreviewConfirmed] = useState(false);
  const [speechStatus, setSpeechStatus] = useState<string | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stepsTrackRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pendingHrefRef = useRef<string | null>(null);
  const navTimerRef = useRef<number | null>(null);
  const guardTimerRef = useRef<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLeaving(false);
    pendingHrefRef.current = null;
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    if (guardTimerRef.current !== null) {
      window.clearTimeout(guardTimerRef.current);
      guardTimerRef.current = null;
    }
    ['/lens', '/tentang', '/masuk', '/daftar', '/communicate', '/bantuan', '/privasi', '/ketentuan', '/keterbatasan-ai'].forEach(
      (href) => router.prefetch(href)
    );
    return () => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }
      if (guardTimerRef.current !== null) {
        window.clearTimeout(guardTimerRef.current);
        guardTimerRef.current = null;
      }
    };
  }, [router]);

  const flushNavigation = () => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    const href = pendingHrefRef.current;
    if (!href) return;
    pendingHrefRef.current = null;
    router.push(href);
  };

  const handleSmoothNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileMenuOpen(false);
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof window === 'undefined') return;

    e.preventDefault();
    if (isLeaving) return;
    pendingHrefRef.current = href;
    setIsLeaving(true);
    if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current);
    if (guardTimerRef.current !== null) window.clearTimeout(guardTimerRef.current);
    navTimerRef.current = window.setTimeout(flushNavigation, 200);
    guardTimerRef.current = window.setTimeout(() => {
      setIsLeaving(false);
    }, 800);
  };

  const scrollStepsBy = (direction: -1 | 1) => {
    stepsTrackRef.current?.scrollBy({ left: direction * 420, behavior: 'smooth' });
  };

  const handleAnchorNav = (e: React.MouseEvent<HTMLAnchorElement>, selector: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.querySelector<HTMLElement>(selector);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -84, duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      target.classList.remove('signova-section-focus');
      void target.offsetWidth;
      target.classList.add('signova-section-focus');
      window.setTimeout(() => {
        target.classList.remove('signova-section-focus');
      }, 700);
    }
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  // Lenis smooth scroll + GSAP ScrollTrigger word-by-word heading reveals
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const heroWords = root.querySelectorAll('[data-hero-heading] .signova-word');
      if (heroWords.length > 0) {
        gsap.fromTo(
          heroWords,
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.065,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
      }

      gsap.utils.toArray<HTMLElement>('[data-scroll-heading]').forEach((heading) => {
        const words = heading.querySelectorAll('.signova-word');
        if (words.length === 0) return;

        gsap.fromTo(
          words,
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: heading,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    }, root);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.style.scrollBehavior = prevScrollBehavior;
    };
  }, []);

  // Fallback for browsers without CSS scroll-driven animations (view() + animation-range)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (typeof window === 'undefined' || typeof CSS === 'undefined') return;

    const supportsScrollTimeline = CSS.supports(
      '(animation-timeline: view()) and (animation-range: entry)'
    );
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (supportsScrollTimeline || prefersReducedMotion) return;

    root.classList.add('signova-scroll-fallback');

    const revealElements = Array.from(root.querySelectorAll<HTMLElement>('.signova-scroll-reveal'));
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    revealElements.forEach((el) => revealObserver.observe(el));

    const heroSection = root.querySelector<HTMLElement>('.signova-hero-stage');
    const parallaxEls = Array.from(root.querySelectorAll<HTMLElement>('.signova-hero-parallax'));

    let rafId = 0;
    const updateScrollEffects = () => {
      rafId = 0;
      if (heroSection && parallaxEls.length > 0) {
        const rect = heroSection.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height * 0.7)));
        for (const el of parallaxEls) {
          const rawOffset = el.style.getPropertyValue('--parallax-offset') || '-84px';
          const offsetPx = parseFloat(rawOffset) || -84;
          el.style.transform = `translate3d(0, ${(offsetPx * progress).toFixed(2)}px, 0)`;
        }
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollEffects);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScrollEffects();

    return () => {
      revealObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      root.classList.remove('signova-scroll-fallback');
    };
  }, []);

  const speakDemoSentence = () => {
    const res = speakIndonesian('Saya ingin belajar.', 1.0);
    setSpeechStatus(res.message);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className="min-h-screen bg-[#F8F7F4] text-[#141414] selection:bg-[#E5EAAE] selection:text-[#141414]"
      >
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/92 backdrop-blur-md border-b border-[#E7E5E0]/70">
        <motion.div
          initial={{ opacity: 0, filter: 'blur(10px)' }}
          animate={
            isLeaving
              ? { opacity: 0, filter: 'blur(0px)' }
              : { opacity: 1, filter: 'blur(0px)' }
          }
          transition={{ duration: isLeaving ? 0.16 : 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 h-20 flex items-center justify-between"
        >
          <SignovaLogo size="md" href="/" />

          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-1 bg-white border border-[#E7E5E0] rounded-full p-1.5 shadow-[0_2px_10px_rgba(20,20,20,0.03)]"
          >
            <a
              href="#fitur-communicate"
              onClick={(e) => handleAnchorNav(e, '#fitur-communicate')}
              className="signova-nav-pour px-4 py-1.5 rounded-full text-[13.5px] font-medium text-[#343432] hover:text-[#141414]"
            >
              Fitur
            </a>
            <a
              href="#cara-kerja"
              onClick={(e) => handleAnchorNav(e, '#cara-kerja')}
              className="signova-nav-pour px-4 py-1.5 rounded-full text-[13.5px] font-medium text-[#343432] hover:text-[#141414]"
            >
              Cara Kerja
            </a>
            <Link
              href="/lens"
              onClick={(e) => handleSmoothNav(e, '/lens')}
              className="signova-nav-pour px-4 py-1.5 rounded-full text-[13.5px] font-medium text-[#343432] hover:text-[#141414]"
            >
              Kamus BISINDO
            </Link>
            <Link
              href="/tentang"
              onClick={(e) => handleSmoothNav(e, '/tentang')}
              className="signova-nav-pour px-4 py-1.5 rounded-full text-[13.5px] font-medium text-[#343432] hover:text-[#141414]"
            >
              Tentang
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/masuk"
              onClick={(e) => handleSmoothNav(e, '/masuk')}
              className="signova-btn-luminous-light px-4 py-2 min-h-[42px] inline-flex items-center justify-center rounded-full bg-white border border-[#E7E5E0] text-sm font-medium text-[#141414]"
            >
              Masuk
            </Link>
            <Link
              href="/daftar"
              onClick={(e) => handleSmoothNav(e, '/daftar')}
              className="signova-btn-luminous inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[42px] rounded-full bg-[#141414] text-white text-[13.5px] font-medium shadow-[0_4px_14px_rgba(20,20,20,0.12)]"
            >
              Mulai Sekarang
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-[#858580] bg-white text-[#141414]"
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </motion.div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-[#E7E5E0] px-5 py-5 space-y-2">
            <a
              href="#fitur-communicate"
              onClick={(e) => handleAnchorNav(e, '#fitur-communicate')}
              className="block w-full text-left py-2.5 text-sm font-medium text-[#141414]"
            >
              Fitur
            </a>
            <a
              href="#cara-kerja"
              onClick={(e) => handleAnchorNav(e, '#cara-kerja')}
              className="block w-full text-left py-2.5 text-sm font-medium text-[#141414]"
            >
              Cara Kerja
            </a>
            <Link
              href="/lens"
              onClick={(e) => handleSmoothNav(e, '/lens')}
              className="block w-full text-left py-2.5 text-sm font-medium text-[#141414]"
            >
              Kamus BISINDO
            </Link>
            <Link
              href="/tentang"
              onClick={(e) => handleSmoothNav(e, '/tentang')}
              className="block w-full text-left py-2.5 text-sm font-medium text-[#141414]"
            >
              Tentang
            </Link>
            <div className="pt-3 border-t border-[#E7E5E0] flex items-center gap-3">
              <Link
                href="/masuk"
                onClick={(e) => handleSmoothNav(e, '/masuk')}
                className="signova-btn-luminous-light flex-1 py-2.5 min-h-[44px] flex items-center justify-center rounded-full bg-white border border-[#858580] text-sm font-medium text-[#141414]"
              >
                Masuk
              </Link>
              <Link
                href="/communicate"
                onClick={(e) => handleSmoothNav(e, '/communicate')}
                className="signova-btn-luminous flex-1 py-2.5 min-h-[44px] flex items-center justify-center rounded-full bg-[#141414] text-white text-sm font-medium"
              >
                Mulai Sekarang
              </Link>
            </div>
          </div>
        )}
      </header>

      <motion.div
        animate={isLeaving ? { opacity: 0, y: -8 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        onAnimationComplete={() => {
          if (isLeaving) flushNavigation();
        }}
        style={{ willChange: 'opacity, transform' }}
      >
      <main>
        <section className="signova-hero-stage relative pt-6 sm:pt-9 lg:pt-10 overflow-hidden border-b border-[#E7E5E0]">
          <motion.div
            initial={{ opacity: 0, filter: 'blur(12px)', scale: 0.988 }}
            animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 relative"
          >
            {/* Static editorial seal (compliant with MOTION 1 and reduced motion) */}
            <div
              className="signova-hero-parallax hidden md:flex items-center justify-center absolute right-6 lg:right-12 top-2 lg:top-4 w-20 h-20 lg:w-24 lg:h-24 pointer-events-none select-none"
              style={{ '--parallax-offset': '-56px' } as React.CSSProperties}
              aria-hidden="true"
            >
              <svg viewBox="0 0 100 100" width={96} height={96} className="w-full h-full">
                <defs>
                  <path
                    id="sealCirclePath"
                    d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                  />
                </defs>
                <text fill="#343432" fontSize="7.4" fontWeight="600" letterSpacing="2.4">
                  <textPath href="#sealCirclePath">KOMUNIKASI INKLUSIF : BISINDO :</textPath>
                </text>
              </svg>
              <span className="w-2.5 h-2.5 rounded-full bg-[#141414] absolute" aria-hidden="true" />
            </div>

            <div className="max-w-[780px] mx-auto text-center relative z-20">
              <h1
                data-hero-heading
                className="font-serif text-[#141414] text-[48px] sm:text-[74px] lg:text-[92px] leading-[0.96] tracking-[-0.025em]"
              >
                <SplitWords text="Setiap isyarat," className="block font-normal" />
                <SplitWords text="sebuah koneksi." className="block italic font-normal mt-1" />
              </h1>

              <p className="mt-4 sm:mt-5 text-[15px] sm:text-[16px] leading-[1.6] text-[#595955] max-w-[540px] mx-auto font-normal">
                Kenali bahasa isyarat, sampaikan pesan, dan temukan cara baru untuk berkomunikasi
                melalui teknologi yang lebih inklusif.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/communicate"
                  onClick={(e) => handleSmoothNav(e, '/communicate')}
                  className="signova-btn-luminous inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[46px] rounded-full bg-[#141414] text-white text-sm font-medium shadow-[0_8px_24px_rgba(20,20,20,0.14)]"
                >
                  Mulai Berkomunikasi
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <a
                  href="#cara-kerja"
                  onClick={(e) => handleAnchorNav(e, '#cara-kerja')}
                  className="signova-btn-luminous-light inline-flex items-center gap-2.5 px-5 py-3.5 min-h-[46px] rounded-full bg-white border border-[#858580] text-[#141414] text-sm font-medium"
                >
                  <span className="w-5 h-5 rounded-full bg-[#141414] text-white inline-flex items-center justify-center">
                    <Play className="w-2.5 h-2.5 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                  Lihat Cara Kerja
                </a>
              </div>
            </div>

            <div className="relative mt-4 sm:mt-4 lg:mt-2 min-h-[320px] md:min-h-[415px] lg:min-h-[465px] flex flex-col items-center justify-end">
              <svg
                viewBox="0 0 1240 480"
                width={1240}
                height={480}
                fill="none"
                aria-hidden="true"
                className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
              >
                <path d="M 185 185 C 215 310, 325 345, 445 315" stroke="#D8D5CD" strokeWidth="1.15" />
                <path d="M 795 320 C 915 350, 1020 315, 1055 205" stroke="#D8D5CD" strokeWidth="1.15" />
                <path
                  d="M 380 250 C 440 190, 800 190, 860 250"
                  stroke="#E4E1D9"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
              </svg>

              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="signova-hero-parallax hidden md:block absolute left-0 lg:left-6 xl:left-12 top-2 lg:top-6 z-20 w-[196px] lg:w-[228px] bg-white border border-[#E7E5E0] rounded-2xl p-3 lg:p-4 shadow-[0_14px_34px_rgba(20,20,20,0.06)] -rotate-2"
                style={{ '--parallax-offset': '-108px' } as React.CSSProperties}
              >
                <div className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0] flex items-center justify-center mb-2.5">
                  <Volume2 className="w-4 h-4 text-[#141414]" aria-hidden="true" />
                </div>
                <div className="text-[13px] lg:text-[14px] font-semibold text-[#141414] leading-snug">
                  Pesan siap dibacakan
                </div>
                <p className="text-[11px] lg:text-[12px] text-[#595955] mt-1 leading-relaxed">
                  Keluaran suara hanya diputar setelah kalimat Anda dikonfirmasi.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="signova-hero-parallax hidden md:block absolute left-[15%] lg:left-[22%] xl:left-[25%] top-[185px] lg:top-[136px] z-30 w-[192px] lg:w-[220px] bg-white border border-[#E7E5E0] rounded-2xl p-3 lg:p-3.5 shadow-[0_12px_28px_rgba(20,20,20,0.07)] -rotate-1"
                style={{ '--parallax-offset': '-72px' } as React.CSSProperties}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] lg:text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#E5EAAE] text-[#141414]">
                    <MessageSquare className="w-3 h-3" aria-hidden="true" />
                    Isyarat dikenali
                  </span>
                  <span className="text-[10px] font-mono text-[#595955]">Demo</span>
                </div>
                <div className="text-[15px] lg:text-[16px] font-semibold text-[#141414] tracking-tight">
                  &ldquo;Terima kasih&rdquo;
                </div>
                <div className="text-[10.5px] lg:text-[11px] text-[#595955] mt-0.5">
                  Ilustrasi kandidat pengenalan terisolasi
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="signova-hero-parallax hidden md:block absolute right-[14%] lg:right-[21%] xl:right-[24%] top-[205px] lg:top-[172px] z-30 w-[198px] lg:w-[226px] bg-white border border-[#E7E5E0] rounded-2xl p-3 lg:p-3.5 shadow-[0_12px_28px_rgba(20,20,20,0.07)] rotate-1"
                style={{ '--parallax-offset': '-92px' } as React.CSSProperties}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-6 h-6 rounded-md bg-[#DCD3F4] text-[#141414] inline-flex items-center justify-center">
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-[12px] lg:text-[13px] font-semibold text-[#141414]">
                    Cari melalui isyarat
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0] flex items-center justify-between text-[10.5px] lg:text-[11px]">
                  <span className="text-[#141414] font-medium">Kandidat: BELAJAR</span>
                  <span className="font-mono text-[#595955]">Ref Video</span>
                </div>
              </motion.div>

              <div
                className="signova-hero-parallax relative z-10 w-[280px] sm:w-[350px] md:w-[390px] lg:w-[465px] mx-auto select-none pointer-events-none"
                style={{ '--parallax-offset': '32px' } as React.CSSProperties}
              >
                <img
                  src="/images/hero-illustration.jpg"
                  width={900}
                  height={1200}
                  fetchPriority="high"
                  alt="Ilustrasi garis tangan membentuk isyarat BISINDO dengan aksen warna pastel"
                  className="w-full h-auto object-contain block rounded-3xl border border-[#E7E5E0] shadow-[0_18px_44px_rgba(20,20,20,0.08)]"
                />
              </div>

              <div className="hidden md:block absolute left-0 bottom-6 lg:bottom-8 max-w-[185px] lg:max-w-[230px]">
                <div className="w-6 h-[1px] bg-[#595955] mb-2.5" />
                <p className="text-[12px] lg:text-[13px] font-medium text-[#343432] leading-relaxed">
                  Bahasa berbeda. Kesempatan tetap sama.
                </p>
                <p className="text-[11px] text-[#595955] mt-0.5">
                  Berfokus pada Bahasa Isyarat Indonesia (BISINDO) lintas wilayah.
                </p>
              </div>

              <div className="hidden md:block absolute right-0 bottom-6 lg:bottom-8 text-right max-w-[180px] lg:max-w-[210px]">
                <div className="flex items-center justify-end gap-2 mb-2">
                  <span className="w-5 h-[1px] bg-[#595955]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#141414]" aria-hidden="true" />
                </div>
                <p className="text-[12px] lg:text-[13px] font-medium text-[#343432] leading-relaxed">
                  Dari isyarat menjadi percakapan.
                </p>
              </div>
            </div>

            <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-3 pb-8 pt-4">
              <div className="bg-white border border-[#E7E5E0] rounded-xl p-3.5 flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#E5EAAE] text-[#141414] inline-flex items-center justify-center shrink-0 mt-0.5">
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-xs font-semibold">Isyarat dikenali: &ldquo;Terima kasih&rdquo;</div>
                  <div className="text-[11px] text-[#595955]">Contoh demonstrasi pengenalan dan suara</div>
                </div>
              </div>
              <div className="bg-white border border-[#E7E5E0] rounded-xl p-3.5 flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#DCD3F4] text-[#141414] inline-flex items-center justify-center shrink-0 mt-0.5">
                  <Search className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-xs font-semibold">Cari arti isyarat di Kamus Visual</div>
                  <div className="text-[11px] text-[#595955]">Referensi video BISINDO terstruktur</div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="py-20 lg:py-28 border-b border-[#E7E5E0]">
          <div className="signova-scroll-reveal max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <span className="text-xs font-mono uppercase tracking-[0.12em] text-[#595955]">
                01 / Tujuan Produk
              </span>
              <h2
                data-scroll-heading
                className="font-serif text-[38px] sm:text-[52px] lg:text-[60px] leading-[1.04] tracking-[-0.02em] mt-4 text-[#141414]"
              >
                <SplitWords text="Bahasa berbeda." />{' '}
                <SplitWords text="Kesempatan berkomunikasi tetap sama." className="italic" />
              </h2>
              <p className="mt-6 text-[15.5px] leading-[1.75] text-[#343432]">
                Signova dirancang sebagai jembatan komunikasi berbantuan AI antara penutur Bahasa
                Isyarat Indonesia (BISINDO) dan masyarakat luas yang belum mengenal bahasa isyarat,
                baik dalam percakapan harian, lingkungan belajar, maupun loket pelayanan publik.
              </p>
              <p className="mt-4 text-[14.5px] leading-[1.7] text-[#595955]">
                Kami menempatkan otonomi pengguna sebagai pusat pengalaman: setiap hasil pengenalan
                bersifat kandidat yang Anda periksa dan konfirmasi sendiri. Signova mendampingi
                interaksi sehari-hari dan tidak menggantikan peran juru bahasa isyarat profesional
                pada konteks krusial.
              </p>
            </div>

            <div className="lg:col-span-6">
              <motion.figure
                initial={{ opacity: 0, y: 32, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4 }}
                className="bg-white p-3 sm:p-4 rounded-2xl border border-[#E7E5E0] shadow-[0_10px_30px_rgba(20,20,20,0.04)]"
              >
                <img
                  src="/images/purpose-illustration.jpg"
                  width={1200}
                  height={900}
                  alt="Ilustrasi dua tangan berjabat dengan gelembung percakapan, melambangkan komunikasi setara"
                  className="w-full aspect-[4/3] object-cover rounded-xl"
                />
                <figcaption className="pt-3 px-1 flex items-center justify-between text-xs text-[#595955]">
                  <span>Komunikasi setara berbasis kendali penuh pengguna</span>
                  <span className="font-mono">BISINDO : INDONESIA</span>
                </figcaption>
              </motion.figure>
            </div>
          </div>
        </section>

        <section id="fitur-communicate" className="py-20 lg:py-28 border-b border-[#E7E5E0]">
          <div className="signova-scroll-reveal max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5EAAE] text-[#141414] text-xs font-semibold">
                  Signova Komunikasi
                </span>
                <h2 data-scroll-heading className="font-serif text-[36px] sm:text-[50px] lg:text-[58px] leading-[1.05] mt-4">
                  <SplitWords text="Isyarat menjadi pesan." />{' '}
                  <SplitWords text="Pesan menjadi percakapan." className="italic" />
                </h2>
              </div>
              <Link
                href="/daftar"
                onClick={(e) => handleSmoothNav(e, '/daftar')}
                className="signova-btn-luminous self-start lg:self-end inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full bg-[#141414] text-white text-sm font-medium"
              >
                Buka Ruang Komunikasi
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 32, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white border border-[#E7E5E0] rounded-2xl p-5 sm:p-7 shadow-[0_12px_36px_rgba(20,20,20,0.04)] grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              <div className="lg:col-span-6 bg-[#141414] rounded-xl p-5 text-[#F8F7F4] flex flex-col justify-between min-h-[290px]">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E5EAAE] text-[#141414] font-semibold">
                    Pratinjau Input Kamera
                  </span>
                  <span className="font-mono text-[#C5C2B8]">Konteks: Pendidikan</span>
                </div>

                <div className="my-6 border border-dashed border-white/25 rounded-xl p-6 text-center">
                  <div className="text-xs font-mono text-[#E5EAAE] mb-1">
                    TANGKAPAN ISYARAT TERISOLASI #3 (CONTOH DEMONSTRASI)
                  </div>
                  <div className="text-2xl font-semibold">Kandidat Utama: BELAJAR</div>
                  <p className="text-xs text-[#C5C2B8] mt-1.5">
                    Alternatif kandidat: ULANG, BACA (menunggu konfirmasi pengguna)
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#C5C2B8]">
                  <span>Privasi: Pemrosesan tanpa rekaman permanen</span>
                  <span className="font-mono">1 isyarat / capture</span>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between gap-4">
                <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                  <div className="text-xs font-medium text-[#595955] mb-2">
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
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-[#343432]">
                      Saran Smart Sentence Builder
                    </span>
                    <span className="text-[11px] font-mono text-[#595955]">
                      Wajib konfirmasi sebelum kirim/suara
                    </span>
                  </div>
                  <div className="text-xl font-semibold text-[#141414]">
                    &ldquo;Saya ingin belajar.&rdquo;
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewConfirmed(true)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-xs font-semibold transition ${
                        previewConfirmed
                          ? 'bg-[#16805B] text-white'
                          : 'signova-btn-luminous bg-[#141414] text-white'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      {previewConfirmed ? 'Pesan Terkonfirmasi' : 'Konfirmasi Kalimat'}
                    </button>

                    <button
                      type="button"
                      disabled={!previewConfirmed}
                      onClick={speakDemoSentence}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full border border-[#858580] text-xs font-medium text-[#141414] hover:bg-[#F8F7F4] disabled:opacity-45 transition"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Bacakan Suara
                    </button>
                  </div>

                  {speechStatus && (
                    <p role="status" className="text-xs text-[#16805B] mt-2">
                      {speechStatus}
                    </p>
                  )}
                </div>

                <div className="text-xs text-[#595955] px-1">
                  Mendukung percakapan 1 perangkat maupun ruang percakapan 2 perangkat.
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="py-20 lg:py-28 border-b border-[#E7E5E0]">
          <div className="signova-scroll-reveal max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1 bg-white border border-[#E7E5E0] rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E7E5E0]">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#141414]" aria-hidden="true" />
                  <span className="text-sm font-semibold">Pencarian Visual Kandidat Teratas (Top-k)</span>
                </div>
                <span className="text-xs font-mono text-[#595955]">Semua Wilayah</span>
              </div>

              <div className="mt-4 space-y-3">
                {[
                  {
                    id: 'voc-terima-kasih',
                    gloss: 'TERIMA KASIH',
                    region: 'Umum (Lintas Wilayah)',
                    note: 'Kandidat referensi #1 : 2 variasi tersedia',
                  },
                  {
                    id: 'voc-maaf',
                    gloss: 'MAAF',
                    region: 'Umum (Lintas Wilayah)',
                    note: 'Kandidat referensi #2 : Ungkapan sopan santun',
                  },
                  {
                    id: 'voc-selamat-pagi',
                    gloss: 'SELAMAT PAGI',
                    region: 'Termasuk variasi Jawa Barat',
                    note: 'Kandidat referensi #3 : Sapaan pembuka',
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={item.gloss}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ x: 4 }}
                    className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#DCD3F4] text-[#141414] font-medium">
                          #{idx + 1}
                        </span>
                        <span className="text-sm font-semibold text-[#141414]">{item.gloss}</span>
                        <span className="text-xs text-[#595955]">: {item.region}</span>
                      </div>
                      <p className="text-xs text-[#595955] mt-1">{item.note}</p>
                    </div>
                    <Link
                      href={`/lens/${item.id}`}
                      onClick={(e) => handleSmoothNav(e, `/lens/${item.id}`)}
                      className="text-xs font-semibold text-[#141414] underline underline-offset-4 py-1"
                    >
                      Lihat Referensi
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DCD3F4] text-[#141414] text-xs font-semibold">
                Kamus Visual
              </span>
              <h2 data-scroll-heading className="font-serif text-[36px] sm:text-[48px] lg:text-[54px] leading-[1.06] mt-4">
                <SplitWords text="Temukan makna di balik" />{' '}
                <SplitWords text="setiap isyarat." className="italic" />
              </h2>
              <p className="mt-5 text-[15px] leading-[1.7] text-[#343432]">
                Pernah melihat sebuah isyarat namun belum mengetahui kosakatanya? Peragakan ulang
                di depan kamera untuk menelusuri kandidat video referensi yang paling mendekati,
                atau telusuri kamus BISINDO berdasarkan kata, kategori, dan variasi wilayah opsional.
              </p>
              <Link
                href="/lens"
                onClick={(e) => handleSmoothNav(e, '/lens')}
                className="signova-btn-luminous mt-7 inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-[#141414] text-white text-sm font-medium"
              >
                Jelajahi Kamus Visual
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="py-20 lg:py-28 border-b border-[#E7E5E0]">
          {(() => {
            const steps = [
              {
                num: '01',
                tag: 'Izin Kamera',
                accent: 'bg-[#E5EAAE]',
                title: 'Aktifkan kamera',
                desc: 'Berikan izin kamera peramban saat dibutuhkan. Tidak ada perekaman otomatis di latar belakang.',
              },
              {
                num: '02',
                tag: 'Input Isyarat',
                accent: 'bg-[#F6D8BE]',
                title: 'Peragakan isyarat',
                desc: 'Peragakan satu isyarat terisolasi per tangkapan di dalam ruang panduan yang jelas.',
              },
              {
                num: '03',
                tag: 'Kendali Penuh',
                accent: 'bg-[#DCD3F4]',
                title: 'Periksa hasil pengenalan',
                desc: 'Tinjau kandidat utama maupun alternatif, koreksi token, atau ketik manual kapan saja.',
              },
              {
                num: '04',
                tag: 'Percakapan',
                accent: 'bg-[#D6E5F5]',
                title: 'Sampaikan pesan',
                desc: 'Konfirmasi kalimat akhir untuk ditampilkan sebagai teks, dibacakan suara, atau dikirim ke ruang percakapan.',
              },
            ];

            return (
              <div className="signova-scroll-reveal max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
                  <div className="max-w-2xl">
                    <span className="text-xs font-mono uppercase tracking-[0.12em] text-[#595955]">
                      Cara Kerja Komunikasi
                    </span>
                    <h2 data-scroll-heading className="font-serif text-[36px] sm:text-[50px] leading-[1.06] mt-3">
                      <SplitWords text="Empat langkah terarah," />{' '}
                      <SplitWords text="tanpa kehilangan kendali." className="italic" />
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-end">
                    <button
                      type="button"
                      onClick={() => scrollStepsBy(-1)}
                      aria-label="Geser langkah ke kiri"
                      className="w-10 h-10 rounded-full border border-[#858580] bg-white text-[#141414] inline-flex items-center justify-center hover:bg-[#F3F1EC] transition"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollStepsBy(1)}
                      aria-label="Geser langkah ke kanan"
                      className="w-10 h-10 rounded-full border border-[#858580] bg-white text-[#141414] inline-flex items-center justify-center hover:bg-[#F3F1EC] transition"
                    >
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div
                  ref={stepsTrackRef}
                  tabIndex={0}
                  aria-label="Daftar empat langkah cara kerja komunikasi"
                  className="flex items-stretch gap-5 lg:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 focus-visible:outline-2 focus-visible:outline-[#141414] rounded-2xl"
                >
                  {steps.map((step, idx) => (
                    <motion.div
                      key={step.num}
                      initial={{ opacity: 0, y: 24, scale: 0.96 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={{ y: -6 }}
                      className="signova-inline-card snap-start w-[82vw] sm:w-[360px] lg:w-[420px] shrink-0 bg-white border border-[#E7E5E0] rounded-2xl p-7 lg:p-8 shadow-[0_10px_30px_rgba(20,20,20,0.04)] flex flex-col justify-between min-h-[250px]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs text-[#595955]">{step.num}</span>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#141414] ${step.accent}`}
                        >
                          {step.tag}
                        </span>
                      </div>
                      <div className="mt-8">
                        <h3 className="font-serif text-[28px] lg:text-[32px] leading-[1.1] text-[#141414]">
                          {step.title}
                        </h3>
                        <p className="text-sm text-[#595955] leading-relaxed mt-3">{step.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })()}
        </section>

        <section className="py-20 lg:py-28 border-b border-[#E7E5E0]">
          <div className="signova-scroll-reveal max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5">
              <h2 data-scroll-heading className="font-serif text-[36px] sm:text-[48px] leading-[1.06] mt-0">
                <SplitWords text="Teknologi yang membantu." />{' '}
                <SplitWords text="Kendali tetap milikmu." className="italic" />
              </h2>
              <p className="mt-4 text-sm text-[#595955] leading-relaxed">
                Signova dibangun dengan keterbukaan penuh atas kemampuan dan batasan teknologi
                pengenalan visual saat ini.
              </p>
              <Link
                href="/keterbatasan-ai"
                onClick={(e) => handleSmoothNav(e, '/keterbatasan-ai')}
                className="inline-block mt-6 text-sm font-semibold text-[#141414] underline underline-offset-4"
              >
                Pelajari Batasan AI Selengkapnya
              </Link>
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
              ].map((item, idx) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="border-t border-[#E7E5E0] pt-4"
                >
                  <div className="flex items-center gap-2 text-base font-semibold text-[#141414]">
                    <CheckCircle2 className="w-4 h-4 text-[#16805B] shrink-0" aria-hidden="true" />
                    {item.title}
                  </div>
                  <p className="text-sm text-[#595955] leading-relaxed mt-2">{item.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#141414] text-[#F8F7F4] py-24 lg:py-32">
          <div className="signova-scroll-reveal max-w-[960px] mx-auto px-5 sm:px-8 text-center">
            <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#C5C2B8]">
              Signova : A New Way to Connect
            </span>
            <h2 data-scroll-heading className="font-serif text-[42px] sm:text-[64px] lg:text-[76px] leading-[1.02] mt-4">
              <SplitWords text="Percakapan berikutnya" />{' '}
              <SplitWords text="dimulai di sini." className="italic text-[#E5EAAE]" />
            </h2>
            <p className="mt-5 text-[15.5px] text-[#C5C2B8] max-w-lg mx-auto leading-relaxed">
              Gunakan Signova secara langsung sebagai tamu untuk komunikasi dasar, atau buat akun
              untuk menyimpan progres belajar dan berkontribusi pada referensi komunitas.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/daftar"
                onClick={(e) => handleSmoothNav(e, '/daftar')}
                className="signova-btn-luminous-light inline-flex items-center gap-2 px-6 py-3.5 min-h-[46px] rounded-full bg-[#F8F7F4] text-[#141414] text-sm font-semibold"
              >
                Mulai Menggunakan Signova
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/lens"
                onClick={(e) => handleSmoothNav(e, '/lens')}
                className="signova-btn-luminous inline-flex items-center gap-2 px-6 py-3.5 min-h-[46px] rounded-full border border-[#595955] text-[#F8F7F4] text-sm font-medium"
              >
                Jelajahi BISINDO
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#F8F7F4] border-t border-[#E7E5E0] py-14">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#E7E5E0]">
            <div className="md:col-span-4">
              <SignovaLogo size="md" showTagline href="/" />
              <p className="text-sm text-[#595955] mt-4 max-w-sm leading-relaxed">
                Platform komunikasi, penemuan referensi visual, dan pembelajaran interaktif Bahasa
                Isyarat Indonesia (BISINDO) berbantuan AI.
              </p>
            </div>

            <div className="md:col-span-2">
              <div className="text-xs font-mono uppercase tracking-wider text-[#595955] mb-3">
                Modul Produk
              </div>
              <ul className="space-y-2.5 text-sm text-[#343432]">
                <li>
                  <Link
                    href="/communicate"
                    onClick={(e) => handleSmoothNav(e, '/communicate')}
                    className="hover:text-[#141414] transition"
                  >
                    Komunikasi
                  </Link>
                </li>
                <li>
                  <Link
                    href="/lens"
                    onClick={(e) => handleSmoothNav(e, '/lens')}
                    className="hover:text-[#141414] transition"
                  >
                    Kamus Visual
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <div className="text-xs font-mono uppercase tracking-wider text-[#595955] mb-3">
                Informasi & Kepercayaan
              </div>
              <ul className="grid grid-cols-2 md:grid-cols-1 gap-y-2.5 gap-x-4 text-sm text-[#343432]">
                <li>
                  <Link
                    href="/bantuan"
                    onClick={(e) => handleSmoothNav(e, '/bantuan')}
                    className="hover:text-[#141414] transition"
                  >
                    Bantuan
                  </Link>
                </li>
                <li>
                  <Link
                    href="/tentang"
                    onClick={(e) => handleSmoothNav(e, '/tentang')}
                    className="hover:text-[#141414] transition"
                  >
                    Tentang
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privasi"
                    onClick={(e) => handleSmoothNav(e, '/privasi')}
                    className="hover:text-[#141414] transition"
                  >
                    Privasi
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ketentuan"
                    onClick={(e) => handleSmoothNav(e, '/ketentuan')}
                    className="hover:text-[#141414] transition"
                  >
                    Ketentuan
                  </Link>
                </li>
                <li>
                  <Link
                    href="/keterbatasan-ai"
                    onClick={(e) => handleSmoothNav(e, '/keterbatasan-ai')}
                    className="hover:text-[#141414] transition"
                  >
                    Keterbatasan AI
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <div className="text-xs font-mono uppercase tracking-wider text-[#595955] mb-3">
                Tim Pengembang
              </div>
              <ul className="space-y-2 text-sm text-[#343432]">
                <li>Imelda Anastasya Putri</li>
                <li>Rafi Ahmad Fauzan</li>
                <li>Marsha Anggun Candraningtyas</li>
                <li>Rendy Aditya Pratama</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#595955]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-semibold text-[#141414]">Signova</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">v1.0</span>
              <span aria-hidden="true">·</span>
              <span>© 2026</span>
            </div>
          </div>
        </div>
      </footer>
      </motion.div>
      </div>
    </MotionConfig>
  );
};
