import React, { useState } from 'react';
import {
  CheckCircle2,
  FileVideo,
  RotateCcw,
  Search,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useSignova } from '../../context/SignovaContext';
import { ContributionItem, REGION_FILTERS } from '../../data/signovaData';
import { VerifiedReferencePlayer } from '../shared/VerifiedReferencePlayer';

export const ValidatorWorkspace: React.FC = () => {
  const {
    user,
    contributions,
    vocabulary,
    updateContributionStatus,
  } = useSignova();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [regionFilter, setRegionFilter] = useState<string>('Semua Wilayah');

  const [selectedId, setSelectedId] = useState<string>(contributions[0]?.id || '');
  const [validatorNoteInput, setValidatorNoteInput] = useState('');
  const [overrideTechWarning, setOverrideTechWarning] = useState(false);
  const [pendingDecision, setPendingDecision] = useState<
    null | 'Disetujui' | 'Perlu Revisi' | 'Ditolak'
  >(null);

  const filteredQueue = contributions.filter((item) => {
    if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
    if (typeFilter !== 'ALL' && item.type !== typeFilter) return false;
    if (regionFilter !== 'Semua Wilayah' && item.region !== regionFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        item.gloss.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.contributorName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeItem: ContributionItem | undefined =
    filteredQueue.find((i) => i.id === selectedId) || filteredQueue[0] || contributions[0];

  const existingMatchingVocab = activeItem
    ? vocabulary.find((v) => v.gloss === activeItem.gloss)
    : undefined;

  const confirmValidatorDecision = () => {
    if (!activeItem || !pendingDecision) return;
    const defaultNote =
      pendingDecision === 'Disetujui'
        ? 'Disetujui oleh validator bahasa untuk publikasi kamus referensi.'
        : pendingDecision === 'Perlu Revisi'
          ? 'Mohon perbaiki kejelasan pencahayaan atau ruang pandang gerakan sesuai pedoman.'
          : 'Ditolak karena atribusi sumber atau kejelasan referensi belum memenuhi pedoman.';

    const finalNote = overrideTechWarning
      ? `[Override Rekomendasi Teknis AI oleh Validator] ${validatorNoteInput.trim() || defaultNote}`
      : validatorNoteInput.trim() || defaultNote;

    updateContributionStatus(
      activeItem.id,
      pendingDecision,
      finalNote,
      `Validator (${user.name})`
    );
    setValidatorNoteInput('');
    setOverrideTechWarning(false);
    setPendingDecision(null);
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#E7E5E0]">
        <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
          Ruang Tinjauan Linguistik Manusia
        </span>
        <h1 className="text-[28px] font-semibold tracking-tight text-[#141414] mt-1">
          Antrean Validator Bahasa BISINDO
        </h1>
        <p className="text-sm text-[#747470]">
          Keputusan linguistik berada sepenuhnya di tangan peninjau manusia. Validator berwenang mengesampingkan peringatan teknis AI bila variasi gerakan valid secara bahasa.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#747470] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari ID, kosakata, kontributor..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs"
          />
        </div>

        <select
          aria-label="Filter Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-medium"
        >
          <option value="ALL">Semua Status</option>
          <option value="Menunggu Tinjauan">Menunggu Tinjauan</option>
          <option value="Perlu Revisi">Perlu Revisi</option>
          <option value="Disetujui">Disetujui</option>
          <option value="Ditolak">Ditolak</option>
        </select>

        <select
          aria-label="Filter Jenis Kontribusi"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-medium"
        >
          <option value="ALL">Semua Jenis Kontribusi</option>
          <option value="Kosakata Baru">Kosakata Baru</option>
          <option value="Variasi Isyarat">Variasi Isyarat</option>
          <option value="Koreksi Referensi">Koreksi Referensi</option>
          <option value="Laporan Referensi">Laporan Referensi</option>
        </select>

        <select
          aria-label="Filter Wilayah Opsional"
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-medium"
        >
          {REGION_FILTERS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Queue + Video-First Review Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Queue Table */}
        <div className="lg:col-span-5 bg-white border border-[#E7E5E0] rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E7E5E0] text-xs font-semibold text-[#141414]">
            Daftar Antrean ({filteredQueue.length})
          </div>
          <div className="divide-y divide-[#E7E5E0] max-h-[520px] overflow-y-auto">
            {filteredQueue.map((item) => {
              const active = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left p-4 transition ${
                    active ? 'bg-[#F8F7F4]' : 'hover:bg-[#FAFAF8]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[#747470]">{item.id}</span>
                    <span className="font-semibold text-[#141414]">{item.status}</span>
                  </div>
                  <div className="text-sm font-bold text-[#141414] mt-1">
                    {item.gloss} ({item.type})
                  </div>
                  <div className="text-xs text-[#747470] mt-0.5">
                    {item.contributorName} • {item.region}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Video Comparison, Technical Report & Decision */}
        {activeItem && (
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-[#747470]">{activeItem.id}</span>
                  <h2 className="text-xl font-bold text-[#141414]">
                    {activeItem.gloss} — {activeItem.region}
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-semibold">
                  {activeItem.overallTechnicalStatus}
                </span>
              </div>

              {/* Side-by-Side Submitted Video vs Existing Reference */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#191A1C] text-[#F8F7F4] p-4 flex flex-col justify-between min-h-[200px]">
                  <span className="text-[11px] font-mono text-[#D6E5F5]">VIDEO DIAJUKAN</span>
                  <div className="my-3 text-center">
                    <FileVideo className="w-6 h-6 mx-auto text-[#D6E5F5] mb-1.5" />
                    <div className="text-xs font-medium">{activeItem.fileName}</div>
                    <div className="text-[11px] text-[#A6A49E] mt-0.5">{activeItem.fileSize}</div>
                  </div>
                  <span className="text-[11px] text-[#A6A49E]">
                    Kontributor: {activeItem.contributorName}
                  </span>
                </div>

                <div>
                  {existingMatchingVocab ? (
                    <VerifiedReferencePlayer entry={existingMatchingVocab} compact />
                  ) : (
                    <div className="h-full min-h-[200px] rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] p-4 flex flex-col justify-center text-center text-xs text-[#747470]">
                      Belum ada entri referensi terverifikasi untuk kosakata <strong>{activeItem.gloss}</strong> di kamus saat ini (Kosakata Baru).
                    </div>
                  )}
                </div>
              </div>

              {/* Metadata & Consent */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                <div><strong>Kategori:</strong> {activeItem.category}</div>
                <div><strong>Sumber:</strong> {activeItem.sourceInfo}</div>
                <div>
                  <strong>Izin Publikasi Kamus:</strong>{' '}
                  {activeItem.publishConsent ? 'Disetujui Kontributor' : 'Tidak'}
                </div>
                <div>
                  <strong>Izin Dataset Pelatihan AI:</strong>{' '}
                  {activeItem.trainingDatasetConsent ? 'Diizinkan Opsional' : 'Tidak Diizinkan'}
                </div>
                <div className="sm:col-span-2">
                  <strong>Deskripsi:</strong> {activeItem.description}
                </div>
              </div>

              {/* Human Override & Validator Notes */}
              <div className="space-y-3">
                <label className="flex items-start gap-2 text-xs text-[#343432] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={overrideTechWarning}
                    onChange={(e) => setOverrideTechWarning(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    <strong className="inline-flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5 text-[#A16207]" />
                      Kesampingkan peringatan teknis AI:
                    </strong>{' '}
                    Gerakan dan variasi bahasa terlihat jelas bagi penutur manusia meskipun ada catatan teknis otomatis.
                  </span>
                </label>

                <div>
                  <label htmlFor="val-notes" className="block text-xs font-semibold mb-1">
                    Catatan Tinjauan Validator Bahasa
                  </label>
                  <textarea
                    id="val-notes"
                    rows={2}
                    value={validatorNoteInput}
                    onChange={(e) => setValidatorNoteInput(e.target.value)}
                    placeholder="Tulis catatan verifikasi linguistik, saran revisi, atau alasan penolakan..."
                    className="w-full p-3 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs"
                  />
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setPendingDecision('Disetujui')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#16805B] text-white text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Setujui Referensi
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDecision('Perlu Revisi')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A16207] text-white text-xs font-semibold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Minta Revisi
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDecision('Ditolak')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B91C1C] text-white text-xs font-semibold"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Tolak
                  </button>
                </div>
              </div>
            </div>

            {/* Validation History */}
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#747470]">
                Riwayat Validasi Entri Ini
              </h3>
              {activeItem.revisionHistory.map((h, i) => (
                <div key={i} className="text-xs py-1.5 border-b last:border-b-0 border-[#E7E5E0]">
                  <span className="font-semibold text-[#141414]">{h.actor}</span>{' '}
                  <span className="font-mono text-[#747470]">({h.date})</span>: {h.note}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Dialog for Significant Decisions */}
      {pendingDecision && activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="val-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
        >
          <div className="bg-white border border-[#E7E5E0] rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 id="val-confirm-title" className="text-lg font-semibold text-[#141414]">
              Konfirmasi Keputusan: {pendingDecision}
            </h3>
            <p className="text-xs text-[#747470] leading-relaxed">
              Anda akan menetapkan status <strong>{pendingDecision}</strong> untuk kontribusi{' '}
              <strong>{activeItem.gloss}</strong> ({activeItem.id}). Keputusan ini akan dicatat pada riwayat audit.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDecision(null)}
                className="px-4 py-2 rounded-full border border-[#E7E5E0] text-xs"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmValidatorDecision}
                className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-semibold"
              >
                Ya, Konfirmasi Keputusan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
