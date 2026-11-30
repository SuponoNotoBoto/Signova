import React, { useState } from 'react';
import { CheckCircle2, LogOut, Volume2 } from 'lucide-react';
import { useSignova } from '../../context/SignovaContext';
import { CONTEXT_OPTIONS, REGION_FILTERS, ROLE_LABELS } from '../../data/signovaData';

export const SettingsView: React.FC = () => {
  const { user, updateUser, logout } = useSignova();

  const [nameInput, setNameInput] = useState(user.name);
  const [emailInput, setEmailInput] = useState(user.email);
  const [newPassword, setNewPassword] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const notifySaved = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 2400);
  };

  const testSpeechVoice = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance('Pengaturan suara Signova aktif.');
      u.lang = 'id-ID';
      u.rate = user.speechRate;
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-5 border-b border-[#E7E5E0] flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
            Profil, Preferensi & Privasi
          </span>
          <h1 className="text-[28px] font-semibold tracking-tight text-[#141414] mt-1">
            Pengaturan Akun & Aksesibilitas
          </h1>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E7E5E0] bg-white text-xs font-semibold text-[#B91C1C]"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar dari Sesi
        </button>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-[#16805B]/10 border border-[#16805B]/30 text-xs text-[#16805B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* 1. Profile & Account */}
      <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#141414]">Profil & Informasi Akun</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Nama Tampilan</label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email Akun</label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
            />
          </div>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-[#747470]">
            Peran aktif: <strong>{ROLE_LABELS[user.role]}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              updateUser({ name: nameInput, email: emailInput });
              notifySaved('Informasi profil berhasil diperbarui.');
            }}
            className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-semibold"
          >
            Simpan Profil
          </button>
        </div>
      </section>

      {/* 2. Communication Preferences, Default Context & Optional Region (No GPS!) */}
      <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#141414]">
          Preferensi Komunikasi & Wilayah Opsional
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Konteks Pengenalan Default</label>
            <select
              value={user.defaultContext}
              onChange={(e) => {
                updateUser({ defaultContext: e.target.value });
                notifySaved('Konteks default diperbarui.');
              }}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
            >
              {CONTEXT_OPTIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Preferensi Referensi Wilayah (Opsional, Tanpa GPS)
            </label>
            <select
              value={user.regionalPreference}
              onChange={(e) => {
                updateUser({ regionalPreference: e.target.value });
                notifySaved('Preferensi wilayah opsional diperbarui.');
              }}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
            >
              {REGION_FILTERS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 3. Camera, Microphone & Speech Synthesis */}
      <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#141414]">
          Perangkat Kamera, Mikrofon & Suara
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
            <div className="font-semibold text-[#141414]">Perangkat Kamera & Mikrofon</div>
            <p className="text-[#747470] mt-1">
              Pemilihan kamera langsung tersedia pada header panel kamera di Communicate, Coach, dan Lens tanpa meminta izin sebelum dibutuhkan.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#141414]">
                Kecepatan Pembacaan Suara ({user.speechRate.toFixed(1)}×)
              </span>
              <button
                type="button"
                onClick={testSpeechVoice}
                className="inline-flex items-center gap-1 underline font-medium"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Uji Suara
              </button>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.3"
              step="0.1"
              value={user.speechRate}
              onChange={(e) => updateUser({ speechRate: Number(e.target.value) })}
              className="w-full accent-[#141414]"
            />
          </div>
        </div>
      </section>

      {/* 4. Accessibility, Privacy, History & Consent */}
      <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#141414]">
          Aksesibilitas, Privasi & Manajemen Persetujuan
        </h2>
        <div className="space-y-3 text-xs text-[#343432]">
          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] cursor-pointer">
            <div>
              <div className="font-semibold text-[#141414]">Kurangi Animasi Antarmuka</div>
              <div className="text-[#747470]">Menonaktifkan transisi gerak dekoratif bagi kenyamanan visual.</div>
            </div>
            <input
              type="checkbox"
              checked={user.reducedMotion}
              onChange={(e) => updateUser({ reducedMotion: e.target.checked })}
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] cursor-pointer">
            <div>
              <div className="font-semibold text-[#141414]">Garis Batas Kontras Lebih Tegas</div>
              <div className="text-[#747470]">Memperjelas batas antarkomponen di ruang kerja aplikasi.</div>
            </div>
            <input
              type="checkbox"
              checked={user.highContrastBorders}
              onChange={(e) => updateUser({ highContrastBorders: e.target.checked })}
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] cursor-pointer">
            <div>
              <div className="font-semibold text-[#141414]">
                Persetujuan Default Penyimpanan Riwayat Percakapan
              </div>
              <div className="text-[#747470]">
                Tetap memerlukan persetujuan peserta lawan bicara pada akhir setiap sesi ruang percakapan.
              </div>
            </div>
            <input
              type="checkbox"
              checked={user.saveHistoryConsent}
              onChange={(e) => updateUser({ saveHistoryConsent: e.target.checked })}
            />
          </label>
        </div>
      </section>

      {/* 5. Password Change */}
      <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-[#141414]">Ubah Kata Sandi</h2>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Kata sandi baru minimal 8 karakter..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
          />
          <button
            type="button"
            disabled={newPassword.length < 8}
            onClick={() => {
              setNewPassword('');
              notifySaved('Kata sandi akun berhasil diperbarui.');
            }}
            className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-semibold disabled:opacity-40"
          >
            Perbarui Sandi
          </button>
        </div>
      </section>
    </div>
  );
};
