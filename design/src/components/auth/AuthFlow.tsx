import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  UserCheck,
} from 'lucide-react';
import { useSignova } from '../../context/SignovaContext';
import { REGION_FILTERS } from '../../data/signovaData';
import { SignovaLogo } from '../shared/SignovaLogo';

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

export const AuthFlow: React.FC = () => {
  const {
    authStep,
    setAuthStep,
    setView,
    updateUser,
    loginAsGuest,
    openAppModule,
  } = useSignova();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('482910');
  const [showPassword, setShowPassword] = useState(false);

  const [selectedPurpose, setSelectedPurpose] = useState(ONBOARDING_PURPOSES[0].id);
  const [regionalPref, setRegionalPref] = useState<string>('Semua Wilayah');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resetFeedback = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const simulateSubmit = (action: () => void) => {
    resetFeedback();
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      action();
    }, 450);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setErrorMsg('Masukkan alamat email yang valid.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal terdiri dari 6 karakter.');
      return;
    }
    simulateSubmit(() => {
      updateUser({
        name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        email,
        isGuest: false,
        role: 'user',
      });
      openAppModule('dashboard');
    });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setErrorMsg('Nama lengkap wajib diisi minimal 2 karakter.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMsg('Format alamat email belum sesuai.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Gunakan kata sandi minimal 8 karakter untuk keamanan akun.');
      return;
    }
    simulateSubmit(() => {
      setSuccessMsg('Kode verifikasi telah dikirimkan ke email Anda (simulasi prototipe).');
      setAuthStep('verify-email');
    });
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setErrorMsg('Masukkan alamat email terdaftar untuk menerima tautan pemulihan.');
      return;
    }
    simulateSubmit(() => {
      setSuccessMsg('Tautan atur ulang kata sandi berhasil disiapkan.');
      setAuthStep('reset-password');
    });
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setErrorMsg('Kata sandi baru minimal 8 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi belum cocok.');
      return;
    }
    simulateSubmit(() => {
      setSuccessMsg('Kata sandi berhasil diperbarui. Silakan masuk.');
      setAuthStep('login');
    });
  };

  const handleVerifyEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length < 4) {
      setErrorMsg('Masukkan kode verifikasi 6 digit.');
      return;
    }
    simulateSubmit(() => {
      setAuthStep('onboarding');
    });
  };

  const handleCompleteOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    simulateSubmit(() => {
      updateUser({
        name: name.trim() || 'Pengguna Signova',
        email: email || 'pengguna@signova.id',
        isGuest: false,
        role:
          selectedPurpose === 'Menggunakan Signova untuk pelayanan'
            ? 'officer'
            : 'user',
        purpose: selectedPurpose,
        regionalPreference: regionalPref,
      });
      openAppModule('dashboard');
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Editorial Photography & Statement */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#141414] text-[#F8F7F4] p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <SignovaLogo inverted size="md" onClick={() => setView('landing')} />
        </div>

        <div className="relative z-10 my-8">
          <div className="rounded-2xl overflow-hidden border border-white/10 mb-7 max-w-[340px]">
            <img
              src="/images/auth-editorial.png"
              alt="Potret monokromatik editorial"
              className="w-full aspect-[4/4.6] object-cover grayscale"
            />
          </div>
          <blockquote className="font-serif text-[34px] xl:text-[40px] leading-[1.08] text-[#F8F7F4]">
            “Setiap percakapan layak dimulai dengan{' '}
            <span className="italic text-[#E5EAAE]">saling memahami.”</span>
          </blockquote>
          <p className="text-xs text-[#A6A49E] mt-3 leading-relaxed max-w-sm">
            Akses komunikasi dasar selalu tersedia untuk tamu tanpa mewajibkan pendaftaran atau pengungkapan kondisi disabilitas.
          </p>
        </div>

        <div className="relative z-10 text-xs text-[#A6A49E] font-mono">
          SIGNOVA V1.2 • BAHASA ISYARAT INDONESIA
        </div>
      </div>

      {/* Right Form Container */}
      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setView('landing')}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#343432] hover:text-[#141414]"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </button>

          <button
            type="button"
            onClick={loginAsGuest}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5E0] text-xs font-medium text-[#141414] hover:bg-[#F1EFEA] transition"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Lanjut sebagai Tamu
          </button>
        </div>

        <div className="w-full max-w-[460px] mx-auto my-10">
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/30 text-xs text-[#B91C1C] flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl bg-[#16805B]/10 border border-[#16805B]/30 text-xs text-[#16805B] flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* 1. LOGIN */}
          {authStep === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              <div>
                <h1 className="font-serif text-[38px] leading-tight text-[#141414]">
                  Selamat datang kembali.
                </h1>
                <p className="text-sm text-[#747470] mt-1">
                  Masuk ke akun Signova Anda atau gunakan akses tamu untuk mulai berkomunikasi.
                </p>
              </div>

              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-[#343432] mb-1.5">
                  Alamat Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.id"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E5E0] text-sm text-[#141414]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-pass" className="text-xs font-semibold text-[#343432]">
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      resetFeedback();
                      setAuthStep('forgot-password');
                    }}
                    className="text-xs text-[#747470] hover:text-[#141414] underline underline-offset-2"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-pass"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white border border-[#E7E5E0] text-sm text-[#141414]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#747470]"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#141414] text-white text-sm font-medium hover:bg-[#2A2A28] transition inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Masuk ke Signova
              </button>

              <div className="pt-3 text-center text-xs text-[#747470]">
                Belum memiliki akun?{' '}
                <button
                  type="button"
                  onClick={() => {
                    resetFeedback();
                    setAuthStep('register');
                  }}
                  className="font-semibold text-[#141414] underline underline-offset-4"
                >
                  Daftar Sekarang
                </button>
              </div>
            </form>
          )}

          {/* 2. REGISTER */}
          {authStep === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4" noValidate>
              <div>
                <h1 className="font-serif text-[38px] leading-tight text-[#141414]">
                  Buat akun Signova.
                </h1>
                <p className="text-sm text-[#747470] mt-1">
                  Simpan kosakata pilihan, progres latihan Coach, dan kelola kontribusi komunitas.
                </p>
              </div>

              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-[#343432] mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Raka Pratama"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E5E0] text-sm"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-[#343432] mb-1.5">
                  Alamat Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.id"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E5E0] text-sm"
                />
              </div>

              <div>
                <label htmlFor="reg-pass" className="block text-xs font-semibold text-[#343432] mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="reg-pass"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white border border-[#E7E5E0] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#747470]"
                    aria-label="Ubah visibilitas sandi"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#141414] text-white text-sm font-medium hover:bg-[#2A2A28] transition inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Lanjutkan Pendaftaran
              </button>

              <div className="pt-2 text-center text-xs text-[#747470]">
                Sudah memiliki akun?{' '}
                <button
                  type="button"
                  onClick={() => {
                    resetFeedback();
                    setAuthStep('login');
                  }}
                  className="font-semibold text-[#141414] underline underline-offset-4"
                >
                  Masuk
                </button>
              </div>
            </form>
          )}

          {/* 3. FORGOT PASSWORD */}
          {authStep === 'forgot-password' && (
            <form onSubmit={handleForgotPassword} className="space-y-4" noValidate>
              <div>
                <h1 className="font-serif text-[36px] leading-tight text-[#141414]">
                  Pulihkan akses akun.
                </h1>
                <p className="text-sm text-[#747470] mt-1">
                  Masukkan alamat email Anda untuk mengatur ulang kata sandi.
                </p>
              </div>

              <div>
                <label htmlFor="fp-email" className="block text-xs font-semibold text-[#343432] mb-1.5">
                  Email Terdaftar
                </label>
                <input
                  id="fp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.id"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E5E0] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#141414] text-white text-sm font-medium inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Kirim Instruksi Pemulihan
              </button>

              <button
                type="button"
                onClick={() => setAuthStep('login')}
                className="w-full text-xs text-[#747470] hover:text-[#141414]"
              >
                Kembali ke halaman masuk
              </button>
            </form>
          )}

          {/* 4. RESET PASSWORD */}
          {authStep === 'reset-password' && (
            <form onSubmit={handleResetPassword} className="space-y-4" noValidate>
              <div>
                <h1 className="font-serif text-[36px] leading-tight text-[#141414]">
                  Atur kata sandi baru.
                </h1>
                <p className="text-sm text-[#747470] mt-1">
                  Buat kata sandi baru minimal 8 karakter untuk akun {email || 'Anda'}.
                </p>
              </div>

              <div>
                <label htmlFor="rp-pass" className="block text-xs font-semibold text-[#343432] mb-1.5">
                  Kata Sandi Baru
                </label>
                <input
                  id="rp-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E5E0] text-sm"
                />
              </div>

              <div>
                <label htmlFor="rp-confirm" className="block text-xs font-semibold text-[#343432] mb-1.5">
                  Konfirmasi Kata Sandi Baru
                </label>
                <input
                  id="rp-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E5E0] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#141414] text-white text-sm font-medium inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Simpan Kata Sandi Baru
              </button>
            </form>
          )}

          {/* 5. EMAIL VERIFICATION */}
          {authStep === 'verify-email' && (
            <form onSubmit={handleVerifyEmail} className="space-y-4" noValidate>
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E7E5E0] flex items-center justify-center">
                <Mail className="w-5 h-5 text-[#141414]" />
              </div>
              <div>
                <h1 className="font-serif text-[36px] leading-tight text-[#141414]">
                  Verifikasi email Anda.
                </h1>
                <p className="text-sm text-[#747470] mt-1">
                  Masukkan kode 6 digit yang dikirimkan ke <span className="font-medium text-[#141414]">{email || 'email Anda'}</span> (terisi otomatis untuk prototipe).
                </p>
              </div>

              <div>
                <label htmlFor="otp-input" className="block text-xs font-semibold text-[#343432] mb-1.5">
                  Kode Verifikasi
                </label>
                <input
                  id="otp-input"
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E7E5E0] text-lg font-mono tracking-[0.25em] text-center"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#141414] text-white text-sm font-medium inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Verifikasi & Lanjut ke Pengaturan Awal
              </button>
            </form>
          )}

          {/* 6. ONBOARDING (No Disability Disclosure Required, Optional Regional Preference) */}
          {authStep === 'onboarding' && (
            <form onSubmit={handleCompleteOnboarding} className="space-y-5">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
                  Langkah Akhir • Personalisasi Ruang Kerja
                </span>
                <h1 className="font-serif text-[36px] leading-tight text-[#141414] mt-1">
                  Bagaimana Anda ingin menggunakan Signova?
                </h1>
                <p className="text-xs text-[#747470] mt-1">
                  Pilihan ini membantu menyesuaikan tampilan awal dan dapat diubah kapan saja. Kami tidak meminta informasi kondisi pendengaran/disabilitas.
                </p>
              </div>

              <div className="space-y-2.5" role="radiogroup" aria-label="Tujuan penggunaan">
                {ONBOARDING_PURPOSES.map((p) => {
                  const active = selectedPurpose === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPurpose(p.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition ${
                        active
                          ? 'bg-white border-[#141414] shadow-[0_2px_10px_rgba(20,20,20,0.05)]'
                          : 'bg-white/60 border-[#E7E5E0] hover:bg-white'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#141414]">{p.id}</div>
                      <div className="text-xs text-[#747470] mt-0.5">{p.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="onb-region" className="block text-xs font-semibold text-[#343432] mb-1">
                  Preferensi Referensi Wilayah (Opsional)
                </label>
                <select
                  id="onb-region"
                  value={regionalPref}
                  onChange={(e) => setRegionalPref(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E5E0] text-sm"
                >
                  {REGION_FILTERS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#747470] mt-1">
                  Signova berfokus pada BISINDO secara umum. Filter wilayah hanya digunakan sebagai informasi referensi opsional.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#141414] text-white text-sm font-medium inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Masuk ke Ruang Kerja Signova
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        <div className="text-center text-xs text-[#747470]">
          Dengan menggunakan Signova, Anda memahami{' '}
          <button type="button" onClick={() => setView('privacy')} className="underline">
            Kebijakan Privasi
          </button>{' '}
          dan{' '}
          <button type="button" onClick={() => setView('ai-limitations')} className="underline">
            Batasan AI
          </button>
          .
        </div>
      </div>
    </div>
  );
};
