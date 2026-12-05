'use client';

import Link from 'next/link';
import React, { useId, useState } from 'react';
import {
  CheckCircle2,
  FileVideo,
  RotateCcw,
  Search,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { VerifiedReferencePlayer } from '@/components/shared/VerifiedReferencePlayer';
import { useSignova } from '@/context/SignovaContext';
import { REGION_FILTERS } from '@/data/fallbackData';

export const ValidatorFeature: React.FC = () => {
  const { user, contributions, vocabulary, updateContributionStatus } = useSignova();

  const searchId = useId();
  const statusId = useId();
  const regionId = useId();
  const noteId = useId();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [regionFilter, setRegionFilter] = useState('Semua Wilayah');
  const [selectedId, setSelectedId] = useState(contributions[0]?.id ?? '');
  const [validatorNote, setValidatorNote] = useState('');
  const [overrideTech, setOverrideTech] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const isAuthorized = user.role === 'validator' || user.role === 'admin';

  if (!isAuthorized) {
    return (
      <div className="bg-white border border-[#E7E5E0] rounded-2xl p-8 max-w-2xl space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase text-[#8A5205]">
          <ShieldAlert className="w-4 h-4" aria-hidden="true" />
          Otorisasi Peran Diperlukan
        </div>
        <h1 className="text-2xl font-semibold text-[#141414]">
          Ruang Kerja Khusus Validator Bahasa
        </h1>
        <p className="text-sm text-[#343432] leading-relaxed">
          Validasi linguistik kontribusi komunitas hanya dapat dilakukan oleh akun dengan peran
          Validator Bahasa atau Administrator yang ditetapkan melalui kebijakan RLS Supabase.
        </p>
        <Link
          href="/ringkasan"
          className="signova-btn-luminous inline-flex items-center px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-medium"
        >
          Kembali ke Ringkasan
        </Link>
      </div>
    );
  }

  const filteredQueue = contributions.filter((item) => {
    if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
    if (regionFilter !== 'Semua Wilayah' && item.region !== regionFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        item.gloss.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.contributorName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeItem =
    filteredQueue.find((i) => i.id === selectedId) || filteredQueue[0] || null;
  const matchingVocab = activeItem
    ? vocabulary.find((v) => v.gloss === activeItem.gloss)
    : undefined;

  const submitDecision = async (decision: 'Disetujui' | 'Perlu Revisi' | 'Ditolak') => {
    if (!activeItem) return;
    setActionMsg(null);
    const defaultNote =
      decision === 'Disetujui'
        ? 'Disetujui oleh validator bahasa untuk publikasi kamus referensi.'
        : decision === 'Perlu Revisi'
          ? 'Mohon perbaiki pencahayaan atau ruang pandang gerakan sesuai pedoman.'
          : 'Ditolak karena atribusi sumber atau kejelasan referensi belum memenuhi pedoman.';
    const finalNote = overrideTech
      ? `[Override Rekomendasi Teknis oleh Validator] ${validatorNote.trim() || defaultNote}`
      : validatorNote.trim() || defaultNote;

    const res = await updateContributionStatus(activeItem.id, decision, finalNote, overrideTech);
    if (res.ok) {
      setValidatorNote('');
      setOverrideTech(false);
      setActionMsg(`Keputusan "${decision}" berhasil disimpan.`);
    } else {
      setActionMsg(res.error ?? 'Gagal menyimpan keputusan validasi.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#E7E5E0]">
        <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
          Validasi Linguistik Manusia
        </span>
        <h1 className="text-[28px] font-semibold tracking-tight text-[#141414] mt-1">
          Ruang Kerja Validator Bahasa
        </h1>
        <p className="text-sm text-[#595955]">
          Tinjau kualitas teknis, bandingkan dengan referensi kamus, dan tetapkan keputusan
          validasi secara manusiawi.
        </p>
      </div>

      <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label htmlFor={searchId} className="block text-xs font-semibold mb-1">
            Cari Antrean
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#595955] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id={searchId}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Gloss, kode, atau kontributor..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs"
            />
          </div>
        </div>
        <div>
          <label htmlFor={statusId} className="block text-xs font-semibold mb-1">
            Status
          </label>
          <select
            id={statusId}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs"
          >
            <option value="ALL">Semua Status</option>
            <option value="Menunggu Tinjauan">Menunggu Tinjauan</option>
            <option value="Perlu Revisi">Perlu Revisi</option>
            <option value="Disetujui">Disetujui</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </div>
        <div>
          <label htmlFor={regionId} className="block text-xs font-semibold mb-1">
            Wilayah
          </label>
          <select
            id={regionId}
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs"
          >
            {REGION_FILTERS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredQueue.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white border border-dashed border-[#858580] text-center text-xs text-[#595955]">
          Tidak ada kontribusi dalam antrean validasi yang sesuai dengan penyaringan.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2.5">
            {filteredQueue.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-4 rounded-2xl border transition ${
                  activeItem?.id === item.id
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white border-[#E7E5E0] text-[#141414] hover:bg-[#F8F7F4]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono opacity-80">
                  <span>{item.referenceCode}</span>
                  <span>{item.status}</span>
                </div>
                <div className="text-base font-semibold mt-1">{item.gloss}</div>
                <div className="text-xs opacity-80 mt-0.5">
                  {item.contributorName} : {item.region}
                </div>
              </button>
            ))}
          </div>

          {activeItem && (
            <div className="lg:col-span-8 bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E7E5E0]">
                <div>
                  <span className="text-xs font-mono text-[#595955]">{activeItem.referenceCode}</span>
                  <h2 className="text-xl font-semibold text-[#141414]">{activeItem.gloss}</h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-medium">
                  Teknis: {activeItem.overallTechnicalStatus}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-[#141414]">
                  <FileVideo className="w-4 h-4" aria-hidden="true" />
                  <span>{activeItem.fileName}</span>
                </div>
                <p>
                  <strong>Sumber:</strong> {activeItem.sourceInfo}
                </p>
                <p>
                  <strong>Deskripsi:</strong> {activeItem.description}
                </p>
              </div>

              {matchingVocab && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#141414]">
                    Perbandingan dengan Entri Kamus Saat Ini
                  </div>
                  <VerifiedReferencePlayer entry={matchingVocab} compact />
                </div>
              )}

              <div className="space-y-3 pt-3 border-t border-[#E7E5E0]">
                <label htmlFor={noteId} className="block text-xs font-semibold">
                  Catatan Validator Bahasa
                </label>
                <textarea
                  id={noteId}
                  rows={3}
                  value={validatorNote}
                  onChange={(e) => setValidatorNote(e.target.value)}
                  placeholder="Tuliskan alasan keputusan atau saran perbaikan yang jelas..."
                  className="w-full p-3 rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs"
                />

                <label className="flex items-center gap-2 text-xs text-[#343432]">
                  <input
                    type="checkbox"
                    checked={overrideTech}
                    onChange={(e) => setOverrideTech(e.target.checked)}
                  />
                  <span>Override rekomendasi teknis AI dengan alasan linguistik di atas</span>
                </label>

                {actionMsg && (
                  <p role="status" className="text-xs text-[#16805B] font-medium">
                    {actionMsg}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void submitDecision('Disetujui')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#16805B] text-white text-xs font-medium"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Setujui Referensi
                  </button>
                  <button
                    type="button"
                    onClick={() => void submitDecision('Perlu Revisi')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#8A5205] text-white text-xs font-medium"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Minta Revisi
                  </button>
                  <button
                    type="button"
                    onClick={() => void submitDecision('Ditolak')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#B91C1C] text-white text-xs font-medium"
                  >
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Tolak
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
