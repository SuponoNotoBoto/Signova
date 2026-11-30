'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useId, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  UserCheck,
} from 'lucide-react';
import { useSignova } from '@/context/SignovaContext';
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

export const AuthView: React.FC<{ mode: AuthPageMode }> = ({ mode }) => {
  const router = useRouter();
  const { signIn, signUp, continueAsGuest } = useSignova();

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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.includes('@')) {
      setErrorMsg('Masukkan alamat email yang valid.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    setLoading(true);
    const res = await signIn(email.trim(), password);
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Gagal masuk. Periksa kembali email dan kata sandi Anda.');
      return;
    }
    router.push('/ringkasan');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!fullName.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMsg('Format email tidak valid.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Kata sandi harus terdiri dari minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    const res = await signUp({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      purpose: selectedPurpose,
      regionalPreference: regionalPref,
    });
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? 'Pendaftaran akun gagal diproses.');
      return;
    }

    if (res.needsVerification) {
      setSuccessMsg(
        'Pendaftaran berhasil. Silakan periksa kotak masuk email Anda untuk tautan konfirmasi sebelum masuk.'
      );
      return;
    }

    router.push('/ringkasan');
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.includes('@')) {
      setErrorMsg('Masukkan alamat email yang terdaftar.');
      return;
    }

    setLoading(true);
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/confirm`,
      });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg('Tautan pemulihan kata sandi telah dikirim ke email Anda jika akun terdaftar.');
      }
    } catch {
      setErrorMsg('Gagal mengirim permintaan pemulihan kata sandi.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestAccess = async () => {
    setLoading(true);
    await continueAsGuest();
    setLoading(false);
    router.push('/communicate');
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#141414] grid grid-cols-1 lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-5 bg-[#141414] text-[#F8F7F4] p-10 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <SignovaLogo size="md" inverted href="/" />
        </div>

        <div className="relative z-10 my-auto py-8">
          <div className="rounded-2xl overflow-hidden border border-white/15 mb-8 max-w-[380px]">
            <img
              src="/images/auth-editorial.png"
              width={900}
              height={1200}
              alt="Interaksi manusia yang hangat dan inklusif"
              className="w-full h-[320px] object-cover grayscale contrast-110"
            />
          </div>
          <h2 className="font-serif text-[38px] leading-[1.06] tracking-tight">
            Komunikasi terbuka,{' '}
            <span className="italic text-[#E5EAAE]">kendali penuh di tangan Anda.</span>
          </h2>
          <p className="text-sm text-[#C5C2B8] mt-3 leading-relaxed max-w-md">
            Gunakan akun untuk menyimpan markah kosakata, jadwal belajar adaptif, dan kontribusi
            komunitas, atau langsung lanjutkan sebagai tamu.
          </p>
        </div>

        <div className="relative z-10 text-xs text-[#C5C2B8] flex items-center justify-between border-t border-white/15 pt-4">
          <span>Signova : BISINDO Lintas Wilayah</span>
          <span>Tanpa Pelacakan Lokasi GPS</span>
        </div>
      </div>

      <main className="lg:col-span-7 flex flex-col justify-center px-5 sm:px-10 lg:px-16 py-10">
        <div className="max-w-[500px] w-full mx-auto">
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#343432] hover:text-[#141414] min-h-[36px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Kembali ke Beranda
            </Link>
            <div className="lg:hidden">
              <SignovaLogo size="sm" href="/" />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/40 flex items-start gap-2.5 text-xs text-[#B91C1C]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl bg-[#16805B]/10 border border-[#16805B]/40 flex items-start gap-2.5 text-xs text-[#16805B]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={(e) => void handleLogin(e)} className="space-y-5">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
                  Masuk Akun
                </span>
                <h1 className="font-serif text-[38px] leading-[1.08] mt-1">
                  Selamat datang kembali.
                </h1>
                <p className="text-sm text-[#595955] mt-1">
                  Masuk untuk mengakses markah kamus, riwayat belajar, dan kontribusi Anda.
                </p>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label htmlFor={emailId} className="block text-xs font-semibold text-[#141414] mb-1.5">
                    Alamat Email
                  </label>
                  <input
                    id={emailId}
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@contoh.id"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm text-[#141414]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor={passwordId} className="text-xs font-semibold text-[#141414]">
                      Kata Sandi
                    </label>
                    <Link
                      href="/lupa-kata-sandi"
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
                      className="w-full px-3.5 py-2.5 pr-11 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm text-[#141414]"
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
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 min-h-[44px] rounded-full bg-[#141414] text-white text-sm font-medium hover:bg-[#2A2A28] transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                Masuk ke Signova
              </button>

              <div className="pt-4 border-t border-[#E7E5E0] space-y-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleGuestAccess()}
                  className="w-full py-2.5 min-h-[44px] rounded-full bg-white border border-[#858580] text-sm font-medium text-[#141414] hover:bg-[#F1EFEA] transition flex items-center justify-center gap-2"
                >
                  <UserCheck className="w-4 h-4" aria-hidden="true" />
                  Lanjutkan Sebagai Tamu (Akses Cepat)
                </button>
                <p className="text-xs text-center text-[#595955]">
                  Belum memiliki akun?{' '}
                  <Link href="/daftar" className="font-semibold text-[#141414] underline">
                    Buat akun baru
                  </Link>
                </p>
              </div>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={(e) => void handleRegister(e)} className="space-y-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
                  Pendaftaran Akun
                </span>
                <h1 className="font-serif text-[36px] leading-[1.08] mt-1">
                  Mulai terhubung dengan BISINDO.
                </h1>
                <p className="text-sm text-[#595955] mt-1">
                  Tidak ada kewajiban mencantumkan status disabilitas atau memilih kota tertentu.
                </p>
              </div>

              <div>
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
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm"
                />
              </div>

              <div>
                <label htmlFor={emailId} className="block text-xs font-semibold text-[#141414] mb-1">
                  Alamat Email
                </label>
                <input
                  id={emailId}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@contoh.id"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor={confirmId}
                    className="block text-xs font-semibold text-[#141414] mb-1"
                  >
                    Ulangi Kata Sandi
                  </label>
                  <input
                    id={confirmId}
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm"
                  />
                </div>
              </div>

              <fieldset className="space-y-2 pt-1">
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
              </fieldset>

              <div>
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
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 min-h-[44px] rounded-full bg-[#141414] text-white text-sm font-medium hover:bg-[#2A2A28] transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                Buat Akun Signova
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <p className="text-xs text-center text-[#595955] pt-2">
                Sudah memiliki akun?{' '}
                <Link href="/masuk" className="font-semibold text-[#141414] underline">
                  Masuk di sini
                </Link>
              </p>
            </form>
          )}

          {mode === 'forgot-password' && (
            <form onSubmit={(e) => void handleForgotPassword(e)} className="space-y-5">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
                  Pemulihan Akun
                </span>
                <h1 className="font-serif text-[36px] leading-[1.08] mt-1">Atur ulang kata sandi.</h1>
                <p className="text-sm text-[#595955] mt-1">
                  Kami akan mengirimkan tautan pengaturan ulang ke alamat email terdaftar Anda.
                </p>
              </div>

              <div>
                <label htmlFor={emailId} className="block text-xs font-semibold text-[#141414] mb-1.5">
                  Alamat Email Terdaftar
                </label>
                <input
                  id={emailId}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@contoh.id"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#858580] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 min-h-[44px] rounded-full bg-[#141414] text-white text-sm font-medium hover:bg-[#2A2A28] transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                Kirim Tautan Pemulihan
              </button>

              <p className="text-xs text-center text-[#595955]">
                Ingat kata sandi Anda?{' '}
                <Link href="/masuk" className="font-semibold text-[#141414] underline">
                  Kembali ke halaman masuk
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};
