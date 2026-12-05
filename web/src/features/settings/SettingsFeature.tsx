'use client';

import { useRouter } from 'next/navigation';
import React, { useId, useState } from 'react';
import { Globe, LogOut, ShieldCheck, Sliders, Volume2 } from 'lucide-react';
import { useSignova } from '@/context/SignovaContext';
import { useToast } from '@/components/shared/ToastProvider';
import { REGION_FILTERS } from '@/data/fallbackData';
import { ROLE_LABELS_I18N, UI_COPY, type AppLanguage } from '@/lib/i18n';

export const SettingsFeature: React.FC = () => {
  const router = useRouter();
  const { user, contexts, updateUserPreferences, signOut, addAuditLog } = useSignova();
  const toast = useToast();

  const lang = user.language ?? 'id';
  const copy = UI_COPY[lang].settings;
  const roleLabels = ROLE_LABELS_I18N[lang];

  const nameId = useId();
  const purposeId = useId();
  const regionId = useId();
  const contextId = useId();
  const languageId = useId();
  const rateId = useId();

  const [name, setName] = useState(user.name);
  const [purpose, setPurpose] = useState(user.purpose);
  const [region, setRegion] = useState(user.regionalPreference);
  const [defaultContext, setDefaultContext] = useState(user.defaultContext);
  const [language, setLanguage] = useState<AppLanguage>(user.language ?? 'id');
  const [speechRate, setSpeechRate] = useState(user.speechRate);
  const [autoSpeak, setAutoSpeak] = useState(user.autoSpeakConfirmed);
  const [historyConsent, setHistoryConsent] = useState(user.saveHistoryConsent);
  const [reducedMotion, setReducedMotion] = useState(user.reducedMotion);
  const [highContrastBorders, setHighContrastBorders] = useState(user.highContrastBorders);

  const handleLanguageChange = (nextLang: AppLanguage) => {
    setLanguage(nextLang);
    void updateUserPreferences({ language: nextLang });
    toast.info(
      nextLang === 'en' ? 'Language switched to English' : 'Bahasa diubah ke Indonesia',
      nextLang === 'en'
        ? 'Interface labels are now shown in English.'
        : 'Tampilan menu kini menggunakan Bahasa Indonesia.'
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeLang = language;
    const toastId = toast.loading(
      activeLang === 'en' ? 'Saving settings...' : 'Menyimpan pengaturan...'
    );
    await updateUserPreferences({
      name,
      purpose,
      regionalPreference: region,
      defaultContext,
      language,
      speechRate,
      autoSpeakConfirmed: autoSpeak,
      saveHistoryConsent: historyConsent,
      reducedMotion,
      highContrastBorders,
    });
    await addAuditLog('Memperbarui preferensi profil dan aksesibilitas', user.name);
    toast.update(toastId, {
      type: 'success',
      title: activeLang === 'en' ? 'Settings saved' : 'Pengaturan disimpan',
      description:
        activeLang === 'en'
          ? 'Your profile and accessibility preferences are updated.'
          : 'Preferensi profil dan aksesibilitas Anda telah diperbarui.',
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-5 border-b border-[#E7E5E0]">
        <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
          {copy.eyebrow}
        </span>
        <h1 className="text-[28px] font-semibold tracking-tight text-[#141414] mt-1">
          {copy.title}
        </h1>
        <p className="text-sm text-[#595955]">{copy.subtitle}</p>
      </div>

      <form onSubmit={(e) => void handleSave(e)} className="space-y-6">
        <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#141414]">{copy.profileTitle}</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-medium text-[#343432]">
              {user.isAuthenticated ? roleLabels[user.role] : copy.publicBadge}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={nameId} className="block text-xs font-semibold text-[#141414] mb-1">
                {copy.displayName}
              </label>
              <input
                id={nameId}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-white border border-[#858580] text-sm"
              />
            </div>

            <div>
              <label htmlFor={purposeId} className="block text-xs font-semibold text-[#141414] mb-1">
                {copy.usagePurpose}
              </label>
              <input
                id={purposeId}
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-white border border-[#858580] text-sm"
              />
            </div>

            <div>
              <label htmlFor={regionId} className="block text-xs font-semibold text-[#141414] mb-1">
                {copy.regionLabel}
              </label>
              <select
                id={regionId}
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-white border border-[#858580] text-sm"
              >
                {REGION_FILTERS.filter((r) => r !== 'Wilayah Belum Tercatat').map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={contextId} className="block text-xs font-semibold text-[#141414] mb-1">
                {copy.defaultContextLabel}
              </label>
              <select
                id={contextId}
                value={defaultContext}
                onChange={(e) => setDefaultContext(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-white border border-[#858580] text-sm"
              >
                {contexts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#141414]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#141414]">{copy.languageSectionTitle}</h2>
          </div>

          <div className="space-y-2.5">
            <label htmlFor={languageId} className="block text-xs font-semibold text-[#141414]">
              {copy.languageLabel}
            </label>
            <div id={languageId} role="radiogroup" aria-label={copy.languageLabel} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  { code: 'id' as const, label: copy.langIdLabel },
                  { code: 'en' as const, label: copy.langEnLabel },
                ] as const
              ).map((option) => {
                const active = language === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleLanguageChange(option.code)}
                    className={`px-4 py-3 rounded-xl border text-left text-sm font-medium transition flex items-center justify-between ${
                      active
                        ? 'bg-[#E5EAAE]/75 border-[#141414] text-[#141414] font-semibold'
                        : 'bg-[#F8F7F4] border-[#E7E5E0] text-[#343432] hover:border-[#858580]'
                    }`}
                  >
                    <span>{option.label}</span>
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        active ? 'bg-[#141414]' : 'border border-[#858580]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#595955]">{copy.languageHelp}</p>
          </div>
        </section>

        <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-[#141414]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#141414]">{copy.audioSectionTitle}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label htmlFor={rateId} className="block text-xs font-semibold text-[#141414] mb-1">
                {copy.speechRateLabel} ({speechRate.toFixed(2)}x)
              </label>
              <input
                id={rateId}
                type="range"
                min={0.75}
                max={1.25}
                step={0.05}
                value={speechRate}
                onChange={(e) => setSpeechRate(Number(e.target.value))}
                className="w-full accent-[#141414]"
              />
            </div>

            <div className="space-y-2.5 text-xs">
              <label className="flex items-center gap-2.5 text-[#141414]">
                <input
                  type="checkbox"
                  checked={autoSpeak}
                  onChange={(e) => setAutoSpeak(e.target.checked)}
                />
                <span>{copy.autoSpeakLabel}</span>
              </label>

              <label className="flex items-center gap-2.5 text-[#141414]">
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={(e) => setReducedMotion(e.target.checked)}
                />
                <span>{copy.reducedMotionLabel}</span>
              </label>

              <label className="flex items-center gap-2.5 text-[#141414]">
                <input
                  type="checkbox"
                  checked={highContrastBorders}
                  onChange={(e) => setHighContrastBorders(e.target.checked)}
                />
                <span>{copy.highContrastLabel}</span>
              </label>
            </div>
          </div>
        </section>

        <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#16805B]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#141414]">{copy.privacySectionTitle}</h2>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs text-[#141414]">
            <input
              type="checkbox"
              checked={historyConsent}
              onChange={(e) => setHistoryConsent(e.target.checked)}
              className="mt-0.5"
            />
            <span>{copy.historyConsentLabel}</span>
          </label>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="signova-btn-luminous inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full bg-[#141414] text-white text-sm font-medium"
          >
            <Sliders className="w-4 h-4" aria-hidden="true" />
            {copy.saveButton}
          </button>

          {user.isAuthenticated && (
            <button
              type="button"
              onClick={async () => {
                await signOut();
                toast.info(
                  lang === 'en' ? 'Signed out' : 'Berhasil keluar',
                  lang === 'en' ? 'Your account session has ended.' : 'Sesi akun Anda telah ditutup.'
                );
                router.push('/');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full border border-[#B91C1C]/50 text-xs font-medium text-[#B91C1C] hover:bg-[#B91C1C]/10 transition"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              {copy.signOutButton}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
