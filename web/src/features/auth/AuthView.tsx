'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  UserCheck,
} from 'lucide-react';
import { useSignova } from '@/context/SignovaContext';
import { useAuthTransition } from '@/components/shared/AuthTransitionProvider';
import { useToast } from '@/components/shared/ToastProvider';
import { REGION_FILTERS } from '@/data/fallbackData';
import { SignovaLogo } from '@/components/shared/SignovaLogo';

export type AuthPageMode = 'login' | 'register' | 'forgot-password';

const ONBOARDING_PURPOSES = [
  {
    id: 'Berkomunikasi menggunakan BISINDO',
    desc: 'Menggunakan penerjemah langsung, penyusun kalimat, dan ruang percakapan sehari-hari.',
  },
  {
    id: 'Memahami bahasa isyarat',
    desc: 'Mencari arti isyarat visual melalui Signova Lens dan mempelajari kosakata dasar.',
  },
  {
    id: 'Belajar BISINDO',
    desc: 'Berlatih gerakan secara bertahap dengan umpan balik terarah dan jadwal pengulangan.',
  },
  {
    id: 'Menggunakan Signova untuk pelayanan',
    desc: 'Mendukung komunikasi ramah akses di loket publik, pendidikan, kesehatan, atau transportasi.',
  },
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const AuthView: React.FC<{ mode: AuthPageMode }> = ({ mode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, signIn, signUp, continueAsGuest } = useSignova();
  const { startAuthTransition } = useAuthTransition();
  const toast = useToast();

  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const regionId = useId();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [selectedPurpose, setSelectedPurpose] = useState(ONBOARDING_PURPOSES[0].id);
  const [regionalPref, setRegionalPref] = useState<string>('Semua Wilayah');

  const [loading, setLoading] = useState(false);
  const [authTransitionState, setAuthTransitionState] = useState<'idle' | 'success' | 'exiting'>(
    'idle'
  );
  const [navLeaving, setNavLeaving] = useState(false);
  const pendingNavRef = useRef<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const navTimerRef = useRef<number | null>(null);
  const guardTimerRef = useRef<number | null>(null);

  useEffect(() => {
    router.prefetch('/');
    router.prefetch('/masuk');
    router.prefetch('/daftar');
    router.prefetch('/lupa-kata-sandi');
    router.prefetch('/ringkasan');
    router.prefetch('/communicate');
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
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

  useEffect(() => {
    if (pathname === '/masuk' || pathname === '/daftar' || pathname === '/lupa-kata-sandi') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAuthTransitionState('idle');
      setNavLeaving(false);
      pendingNavRef.current = null;
      setLoading(false);
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }
      if (guardTimerRef.current !== null) {
        window.clearTimeout(guardTimerRef.current);
        guardTimerRef.current = null;
      }
    }
  }, [pathname]);

  const flushNavLeave = () => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    const dest = pendingNavRef.current;
    if (!dest) return;
    pendingNavRef.current = null;
    router.push(dest);
  };

  const handleSmoothLeaveNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const prefersReduced =
      user.reducedMotion ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced || typeof window === 'undefined') return;

    e.preventDefault();
    if (navLeaving || authTransitionState !== 'idle') return;
    pendingNavRef.current = href;
    setNavLeaving(true);
    if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current);
    if (guardTimerRef.current !== null) window.clearTimeout(guardTimerRef.current);
    navTimerRef.current = window.setTimeout(flushNavLeave, 220);
    guardTimerRef.current = window.setTimeout(() => {
      setNavLeaving(false);
    }, 800);
  };

  const triggerSuccessTransition = (destination: string) => {
    const prefersReduced =
      user.reducedMotion ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced || typeof window === 'undefined') {
      router.push(destination);
      return;
    }

    setAuthTransitionState('success');
    const t1 = window.setTimeout(() => {
      setAuthTransitionState('exiting');
      startAuthTransition(destination);
    }, 240);
    const t2 = window.setTimeout(() => {
      setAuthTransitionState('idle');
    }, 860);

    timersRef.current.push(t1, t2);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || authTransitionState !== 'idle') return;

    if (!email.includes('@')) {
      toast.error('Periksa kembali data Anda', 'Masukkan alamat email yang valid.');
      return;
    }
    if (password.length < 6) {
      toast.error('Periksa kembali data Anda', 'Kata sandi minimal 6 karakter.');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Memverifikasi akun...', 'Menghubungkan ke Signova');
    const res = await signIn(email.trim(), password);
    setLoading(false);
    if (!res.ok) {
      const msg = res.error ?? 'Gagal masuk. Periksa kembali email dan kata sandi Anda.';
      toast.update(toastId, { type: 'error', title: 'Gagal masuk', description: msg });
      return;
    }
    toast.update(toastId, {
      type: 'success',
      title: 'Berhasil masuk',
      description: 'Selamat datang kembali di Signova.',
    });
    triggerSuccessTransition('/ringkasan');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || authTransitionState !== 'idle') return;

    if (!fullName.trim()) {
      toast.error('Periksa kembali data Anda', 'Nama lengkap wajib diisi.');
      return;
    }
    if (!email.includes('@')) {
      toast.error('Periksa kembali data Anda', 'Format email tidak valid.');
      return;
    }
    if (password.length < 6) {
      toast.error('Periksa kembali data Anda', 'Kata sandi harus terdiri dari minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Periksa kembali data Anda', 'Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Mendaftarkan akun...', 'Menyiapkan profil Signova Anda');
    const res = await signUp({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      purpose: selectedPurpose,
      regionalPreference: regionalPref,
    });
    setLoading(false);

    if (!res.ok) {
      const msg = res.error ?? 'Pendaftaran akun gagal diproses.';
      toast.update(toastId, { type: 'error', title: 'Pendaftaran gagal', description: msg });
      return;
    }

    if (res.needsVerification) {
      toast.update(toastId, {
        type: 'info',
        title: 'Verifikasi email diperlukan',
        description: 'Periksa kotak masuk email Anda sebelum masuk.',
      });
      return;
    }

    toast.update(toastId, {
      type: 'success',
      title: 'Akun berhasil dibuat',
      description: 'Selamat datang di Signova.',
    });
    triggerSuccessTransition('/ringkasan');
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || authTransitionState !== 'idle') return;

    if (!email.includes('@')) {
      toast.error('Periksa kembali data Anda', 'Masukkan alamat email yang terdaftar.');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Mengirim tautan pemulihan...', 'Memeriksa email terdaftar');
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/confirm`,
      });
      if (error) {
        toast.update(toastId, {
          type: 'error',
          title: 'Gagal mengirim tautan',
          description: error.message,
        });
      } else {
        toast.update(toastId, {
          type: 'success',
          title: 'Tautan pemulihan dikirim',
          description: 'Silakan periksa kotak masuk email Anda.',
        });
      }
    } catch {
      toast.update(toastId, {
        type: 'error',
        title: 'Gagal mengirim tautan',
        description: 'Gagal mengirim permintaan pemulihan kata sandi.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGuestAccess = async () => {
    if (loading || authTransitionState !== 'idle') return;
    setLoading(true);
    const toastId = toast.loading('Menyiapkan sesi tamu...');
    await continueAsGuest();
    setLoading(false);
    toast.update(toastId, {
      type: 'success',
      title: 'Masuk sebagai Tamu',
      description: 'Anda dapat langsung menggunakan ruang komunikasi.',
    });
    triggerSuccessTransition('/communicate');
  };

  const isAuthDone = authTransitionState === 'success' || authTransitionState === 'exiting';
  const isExiting = authTransitionState === 'exiting';

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        key={mode}
        initial={{ opacity: 0, filter: 'blur(12px)', scale: 0.988 }}
        animate={
          navLeaving
            ? { opacity: 0, y: -8, filter: 'blur(0px)', scale: 1 }
            : { opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }
        }
        transition={{ duration: navLeaving ? 0.18 : 0.65, ease: EASE_OUT }}
        onAnimationComplete={() => {
          if (navLeaving) flushNavLeave();
        }}
        className="min-h-screen bg-[#F8F7F4] text-[#141414] grid grid-cols-1 lg:grid-cols-12 relative overflow-x-clip"
      >
        <motion.div
          initial={{ opacity: 0, x: -28 }}
          animate={
            isExiting
              ? { opacity: 0.4, x: -12 }
              : { opacity: 1, x: 0 }
          }
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="hidden lg:flex lg:col-span-5 bg-[#141414] text-[#F8F7F4] p-10 flex-col justify-between relative overflow-hidden"
        >
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT }}
            className="relative z-10"
          >
            <SignovaLogo size="md" inverted href="/" />
          </motion.div>

          <div className="relative z-10 my-auto py-8">
            <motion.div
              initial={{ opacity: 0, x: -24, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE_OUT }}
              className="rounded-2xl overflow-hidden border border-white/15 mb-8 max-w-[380px]"
            >
              <img
                src="/images/auth-illustration.jpg"
                width={900}
                height={1200}
                alt="Ilustrasi tangan dengan titik pelacakan sendi dan kartu isyarat"
                className="w-full h-[320px] object-contain bg-[#F8F7F4]"
              />
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: EASE_OUT }}
              className="font-serif text-[38px] leading-[1.06] tracking-tight"
            >
              Komunikasi terbuka,{' '}
              <span className="italic text-[#E5EAAE]">kendali penuh di tangan Anda.</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32, ease: EASE_OUT }}
              className="text-sm text-[#C5C2B8] mt-3 leading-relaxed max-w-md"
            >
              Gunakan akun untuk menyimpan markah kosakata, jadwal belajar adaptif, dan kontribusi
              komunitas, atau langsung lanjutkan sebagai tamu.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.38, ease: EASE_OUT }}
            className="relative z-10 text-xs text-[#C5C2B8] flex items-center justify-between border-t border-white/15 pt-4"
          >
            <span>Signova : BISINDO Lintas Wilayah</span>
            <span>Tanpa Pelacakan Lokasi GPS</span>
          </motion.div>
        </motion.div>

        <motion.main
          animate={
            isExiting
              ? { opacity: 0, y: 18, scale: 0.985 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={{ duration: 0.36, ease: EASE_OUT }}
          className="lg:col-span-7 flex flex-col justify-center px-5 sm:px-10 lg:px-16 py-10"
        >
          <div className="max-w-[500px] w-full mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.04, ease: EASE_OUT }}
              className="flex items-center justify-between mb-8"
            >
              <Link
                href="/"
                onClick={(e) => handleSmoothLeaveNav(e, '/')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#343432] hover:text-[#141414] min-h-[36px]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Kembali ke Beranda
              </Link>
              <div className="lg:hidden">
                <SignovaLogo size="sm" href="/" />
              </div>
            </motion.div>

            {mode === 'login' && (
              <form onSubmit={(e) => void handleLogin(e)} className="space-y-5">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.1, ease: EASE_OUT }}
                >
                  <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
                    Masuk Akun
                  </span>
                  <h1 className="font-serif text-[38px] leading-[1.08] mt-1">
                    Selamat datang kembali.
                  </h1>
                  <p className="text-sm text-[#595955] mt-1">
                    Masuk untuk mengakses markah kamus, riwayat belajar, dan kontribusi Anda.
                  </p>
                </motion.div>

                <div className="space-y-3.5">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.16, ease: EASE_OUT }}
                  >
                    <label
                      htmlFor={emailId}
                      className="block text-xs font-semibold text-[#141414] mb-1.5"
                    >
                      Alamat Email
                    </label>
                    <input
                      id={emailId}
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@gmail.com"
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm text-[#141414] transition-shadow focus:shadow-[0_0_0_3px_rgba(20,20,20,0.08)]"
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.22, ease: EASE_OUT }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor={passwordId} className="text-xs font-semibold text-[#141414]">
                        Kata Sandi
                      </label>
                      <Link
                        href="/lupa-kata-sandi"
                        onClick={(e) => handleSmoothLeaveNav(e, '/lupa-kata-sandi')}
                        className="text-xs text-[#343432] underline underline-offset-2 hover:text-[#141414]"
                      >
                        Lupa kata sandi?
                      </Link>
                    </div>
                    <div className="relative">
                      <input
                        id={passwordId}
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className="w-full px-3.5 py-2.5 pr-11 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm text-[#141414] transition-shadow focus:shadow-[0_0_0_3px_rgba(20,20,20,0.08)]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#343432] hover:text-[#141414]"
                        aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.28, ease: EASE_OUT }}
                >
                  <motion.button
                    type="submit"
                    disabled={loading || isAuthDone}
                    whileTap={{ scale: 0.97 }}
                    className="signova-btn-luminous w-full py-3 min-h-[44px] rounded-full bg-[#141414] text-white text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {isAuthDone ? (
                        <motion.span
                          key="auth-success"
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          transition={{ duration: 0.2, ease: EASE_OUT }}
                          className="inline-flex items-center gap-2"
                        >
                          <CheckCircle2 className="w-5 h-5 text-[#E5EAAE]" aria-hidden="true" />
                        </motion.span>
                      ) : loading ? (
                        <motion.span
                          key="auth-loading"
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.85 }}
                          transition={{ duration: 0.18 }}
                          className="inline-flex items-center justify-center"
                        >
                          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="auth-idle"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16 }}
                          className="inline-flex items-center gap-2"
                        >
                          Masuk ke Signova
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.34, ease: EASE_OUT }}
                  className="pt-4 border-t border-[#E7E5E0] space-y-3"
                >
                  <motion.button
                    type="button"
                    disabled={loading || isAuthDone}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => void handleGuestAccess()}
                    className="w-full py-2.5 min-h-[44px] rounded-full bg-white border border-[#858580] text-sm font-medium text-[#141414] hover:bg-[#F1EFEA] transition flex items-center justify-center gap-2"
                  >
                    <UserCheck className="w-4 h-4" aria-hidden="true" />
                    Lanjutkan Sebagai Tamu (Akses Cepat)
                  </motion.button>
                  <p className="text-xs text-center text-[#595955]">
                    Belum memiliki akun?{' '}
                    <Link
                      href="/daftar"
                      onClick={(e) => handleSmoothLeaveNav(e, '/daftar')}
                      className="font-semibold text-[#141414] underline"
                    >
                      Buat akun baru
                    </Link>
                  </p>
                </motion.div>
              </form>
            )}

            {mode === 'register' && (
              <form onSubmit={(e) => void handleRegister(e)} className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT }}
                >
                  <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
                    Pendaftaran Akun
                  </span>
                  <h1 className="font-serif text-[36px] leading-[1.08] mt-1">
                    Mulai terhubung dengan BISINDO.
                  </h1>
                  <p className="text-sm text-[#595955] mt-1">
                    Tidak ada kewajiban mencantumkan status disabilitas atau memilih kota tertentu.
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.14, ease: EASE_OUT }}
                >
                  <label htmlFor={nameId} className="block text-xs font-semibold text-[#141414] mb-1">
                    Nama Tampilan
                  </label>
                  <input
                    id={nameId}
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama lengkap atau nama panggilan"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm transition-shadow focus:shadow-[0_0_0_3px_rgba(20,20,20,0.08)]"
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.19, ease: EASE_OUT }}
                >
                  <label htmlFor={emailId} className="block text-xs font-semibold text-[#141414] mb-1">
                    Alamat Email
                  </label>
                  <input
                    id={emailId}
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@gmail.com"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm transition-shadow focus:shadow-[0_0_0_3px_rgba(20,20,20,0.08)]"
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.24, ease: EASE_OUT }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <div>
                    <label
                      htmlFor={passwordId}
                      className="block text-xs font-semibold text-[#141414] mb-1"
                    >
                      Kata Sandi
                    </label>
                    <input
                      id={passwordId}
                      type="password"
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm transition-shadow focus:shadow-[0_0_0_3px_rgba(20,20,20,0.08)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={confirmId}
                      className="block text-xs font-semibold text-[#141414] mb-1"
                    >
                      Konfirmasi Kata Sandi
                    </label>
                    <input
                      id={confirmId}
                      type="password"
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Konfirmasi Kata Sandi"
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm transition-shadow focus:shadow-[0_0_0_3px_rgba(20,20,20,0.08)]"
                    />
                  </div>
                </motion.div>

                <motion.fieldset
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.29, ease: EASE_OUT }}
                  className="space-y-2 pt-1"
                >
                  <legend className="text-xs font-semibold text-[#141414]">
                    Tujuan Utama Penggunaan
                  </legend>
                  <div className="grid grid-cols-1 gap-2">
                    {ONBOARDING_PURPOSES.map((p) => (
                      <label
                        key={p.id}
                        className={`p-3 rounded-xl border transition flex items-start gap-2.5 ${
                          selectedPurpose === p.id
                            ? 'bg-[#E5EAAE]/45 border-[#141414]'
                            : 'bg-white border-[#E7E5E0] hover:bg-[#FAFAF8]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="purpose"
                          checked={selectedPurpose === p.id}
                          onChange={() => setSelectedPurpose(p.id)}
                          className="mt-0.5"
                        />
                        <span>
                          <span className="block text-xs font-semibold text-[#141414]">{p.id}</span>
                          <span className="block text-[11px] text-[#595955] mt-0.5">{p.desc}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </motion.fieldset>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.34, ease: EASE_OUT }}
                >
                  <label htmlFor={regionId} className="block text-xs font-semibold text-[#141414] mb-1">
                    Preferensi Referensi Wilayah (Opsional)
                  </label>
                  <select
                    id={regionId}
                    value={regionalPref}
                    onChange={(e) => setRegionalPref(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm"
                  >
                    {REGION_FILTERS.filter((r) => r !== 'Wilayah Belum Tercatat').map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.38, ease: EASE_OUT }}
                >
                  <motion.button
                    type="submit"
                    disabled={loading || isAuthDone}
                    whileTap={{ scale: 0.97 }}
                    className="signova-btn-luminous w-full py-3 min-h-[44px] rounded-full bg-[#141414] text-white text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {isAuthDone ? (
                        <motion.span
                          key="reg-success"
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          transition={{ duration: 0.2, ease: EASE_OUT }}
                          className="inline-flex items-center gap-2"
                        >
                          <CheckCircle2 className="w-5 h-5 text-[#E5EAAE]" aria-hidden="true" />
                        </motion.span>
                      ) : loading ? (
                        <motion.span
                          key="reg-loading"
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.85 }}
                          transition={{ duration: 0.18 }}
                          className="inline-flex items-center justify-center"
                        >
                          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="reg-idle"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16 }}
                          className="inline-flex items-center gap-2"
                        >
                          Buat Akun Signova
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.42, ease: EASE_OUT }}
                  className="text-xs text-center text-[#595955] pt-2"
                >
                  Sudah memiliki akun?{' '}
                  <Link
                    href="/masuk"
                    onClick={(e) => handleSmoothLeaveNav(e, '/masuk')}
                    className="font-semibold text-[#141414] underline"
                  >
                    Masuk di sini
                  </Link>
                </motion.p>
              </form>
            )}

            {mode === 'forgot-password' && (
              <form onSubmit={(e) => void handleForgotPassword(e)} className="space-y-5">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.1, ease: EASE_OUT }}
                >
                  <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
                    Pemulihan Akun
                  </span>
                  <h1 className="font-serif text-[36px] leading-[1.08] mt-1">
                    Atur ulang kata sandi.
                  </h1>
                  <p className="text-sm text-[#595955] mt-1">
                    Kami akan mengirimkan tautan pengaturan ulang ke alamat email terdaftar Anda.
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT }}
                >
                  <label htmlFor={emailId} className="block text-xs font-semibold text-[#141414] mb-1.5">
                    Alamat Email Terdaftar
                  </label>
                  <input
                    id={emailId}
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@gmail.com"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm transition-shadow focus:shadow-[0_0_0_3px_rgba(20,20,20,0.08)]"
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.24, ease: EASE_OUT }}
                >
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileTap={{ scale: 0.97 }}
                    className="signova-btn-luminous w-full py-3 min-h-[44px] rounded-full bg-[#141414] text-white text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {loading ? (
                        <motion.span
                          key="fp-loading"
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.85 }}
                          transition={{ duration: 0.18 }}
                          className="inline-flex items-center justify-center"
                        >
                          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="fp-idle"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16 }}
                        >
                          Kirim Tautan Pemulihan
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.3, ease: EASE_OUT }}
                  className="text-xs text-center text-[#595955]"
                >
                  Ingat kata sandi Anda?{' '}
                  <Link
                    href="/masuk"
                    onClick={(e) => handleSmoothLeaveNav(e, '/masuk')}
                    className="font-semibold text-[#141414] underline"
                  >
                    Kembali ke halaman masuk
                  </Link>
                </motion.p>
              </form>
            )}
          </div>
        </motion.main>
      </motion.div>
    </MotionConfig>
  );
};
