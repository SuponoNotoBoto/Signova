'use client';

import Link from 'next/link';
import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useSignova } from '@/context/SignovaContext';
import { REGION_FILTERS } from '@/data/fallbackData';
import { createClient } from '@/lib/supabase/client';
import type { ContributionItem, QualityCheckMetric } from '@/types/signova';

type CommunityView = 'dashboard' | 'new-form' | 'detail';

export const CommunityFeature: React.FC = () => {
  const supabase = useMemo(() => createClient(), []);
  const { user, contributions, addContribution, resubmitContribution } = useSignova();

  const statusFilterId = useId();
  const typeSelectId = useId();
  const glossId = useId();
  const regionId = useId();
  const sourceId = useId();
  const descId = useId();
  const videoUploadId = useId();
  const revisionInputId = useId();

  const [subView, setSubView] = useState<CommunityView>('dashboard');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedId, setSelectedId] = useState(contributions[0]?.id ?? '');

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [contribType, setContribType] = useState<ContributionItem['type']>('Kosakata Baru');
  const [gloss, setGloss] = useState('');
  const [region, setRegion] = useState('Umum (Lintas Wilayah)');
  const [description, setDescription] = useState('');
  const [sourceInfo, setSourceInfo] = useState('');
  const [usageNotes] = useState('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoFileName, setVideoFileName] = useState('');
  const [videoFileSize, setVideoFileSize] = useState('');
  const [videoObjectUrl, setVideoObjectUrl] = useState<string | null>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null);
  const [measuredDuration, setMeasuredDuration] = useState<number | null>(null);

  const [publishConsent, setPublishConsent] = useState(false);
  const [trainingConsent, setTrainingConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const [revisionNote, setRevisionNote] = useState('');
  const [revisionFileName] = useState('');

  useEffect(() => {
    return () => {
      if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    };
  }, [videoObjectUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);

    const url = URL.createObjectURL(file);
    setSelectedFile(file);
    setVideoFileName(file.name);
    setVideoFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    setVideoObjectUrl(url);
    setMeasuredWidth(null);
    setMeasuredHeight(null);
    setMeasuredDuration(null);

    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.src = url;
    tempVideo.onloadedmetadata = () => {
      setMeasuredWidth(tempVideo.videoWidth || null);
      setMeasuredHeight(tempVideo.videoHeight || null);
      setMeasuredDuration(
        Number.isFinite(tempVideo.duration) ? Number(tempVideo.duration.toFixed(1)) : null
      );
    };
  };

  const builtQualityMetrics: QualityCheckMetric[] = useMemo(() => {
    const resOk = measuredWidth !== null && measuredHeight !== null && measuredHeight >= 480;
    const durOk = measuredDuration !== null && measuredDuration >= 1 && measuredDuration <= 15;
    return [
      {
        id: 'fmt',
        label: 'Format Berkas',
        status: selectedFile ? 'pass' : 'fail',
        measuredValue: selectedFile?.type || 'Belum dipilih',
      },
      {
        id: 'res',
        label: 'Resolusi Video',
        status: measuredWidth ? (resOk ? 'pass' : 'warning') : 'warning',
        measuredValue:
          measuredWidth && measuredHeight
            ? `${measuredWidth} x ${measuredHeight} px`
            : 'Belum terbaca oleh browser',
      },
      {
        id: 'dur',
        label: 'Durasi Video',
        status: measuredDuration ? (durOk ? 'pass' : 'warning') : 'warning',
        measuredValue: measuredDuration ? `${measuredDuration} detik` : 'Belum terbaca',
      },
      {
        id: 'srv',
        label: 'Pemeriksaan Ketajaman & Landmark Server',
        status: 'warning',
        measuredValue: 'Menunggu antrean skrip kualitas server (ai/scripts/inspect_video_quality.py)',
      },
    ];
  }, [measuredDuration, measuredHeight, measuredWidth, selectedFile]);

  const overallTechnicalStatus: ContributionItem['overallTechnicalStatus'] =
    selectedFile && measuredHeight && measuredHeight >= 480
      ? 'Lolos Pemeriksaan Teknis'
      : 'Perlu Ditinjau';

  const handleSubmitContribution = async () => {
    setFormError(null);
    setSubmitSuccess(null);
    if (!gloss.trim() || !description.trim() || !sourceInfo.trim()) {
      setFormError('Lengkapi gloss, deskripsi, dan informasi sumber sebelum mengirim.');
      return;
    }
    if (!selectedFile) {
      setFormError('Pilih berkas video referensi terlebih dahulu.');
      return;
    }
    if (!publishConsent) {
      setFormError('Persetujuan publikasi referensi diperlukan untuk mengajukan kontribusi kamus.');
      return;
    }

    setSubmitting(true);
    try {
      if (user.id && selectedFile) {
        const storageKey = `${user.id}/${Date.now()}_${selectedFile.name.replace(/\s+/g, '_')}`;
        await supabase.storage.from('contribution-videos').upload(storageKey, selectedFile);
      }

      const res = await addContribution({
        type: contribType,
        gloss: gloss.trim().toUpperCase(),
        category: 'Umum',
        region,
        contributorName: user.name,
        sourceInfo: sourceInfo.trim(),
        description: description.trim(),
        usageNotes: usageNotes.trim(),
        fileName: videoFileName,
        fileSize: videoFileSize,
        status: 'Menunggu Tinjauan',
        overallTechnicalStatus,
        publishConsent,
        trainingDatasetConsent: trainingConsent,
        qualityMetrics: builtQualityMetrics,
        revisionHistory: [
          {
            date: new Date().toLocaleDateString('id-ID'),
            actor: user.name,
            note: 'Mengajukan kontribusi video referensi baru.',
          },
        ],
      });

      if (!res.ok) {
        setFormError(res.error ?? 'Gagal mengirim kontribusi.');
      } else {
        setSubmitSuccess('Kontribusi berhasil dikirim ke antrean Validator Bahasa.');
        setSubView('dashboard');
        setStep(1);
        setPublishConsent(false);
        setTrainingConsent(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const filteredContributions = contributions.filter(
    (c) => statusFilter === 'ALL' || c.status === statusFilter
  );

  const activeContribution =
    contributions.find((c) => c.id === selectedId) || contributions[0] || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E7E5E0]">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D6E5F5] text-[#141414] text-xs font-semibold">
            Signova Community
          </span>
          <h1 className="text-[28px] font-semibold tracking-tight text-[#141414] mt-2">
            Pusat Kontribusi & Dokumentasi BISINDO
          </h1>
          <p className="text-sm text-[#595955]">
            Ajukan kosakata atau variasi wilayah dari daerah mana pun dengan pemeriksaan teknis dan
            validasi linguistik manusia.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setSubmitSuccess(null);
            setStep(1);
            setSubView('new-form');
          }}
          className="signova-btn-luminous inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full bg-[#141414] text-white text-xs sm:text-sm font-medium self-start"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Ajukan Kontribusi Baru
        </button>
      </div>

      {submitSuccess && (
        <div
          role="status"
          className="p-4 rounded-xl bg-[#16805B]/10 border border-[#16805B]/40 text-xs text-[#16805B] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{submitSuccess}</span>
        </div>
      )}

      {subView === 'dashboard' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor={statusFilterId} className="text-xs font-semibold text-[#141414]">
                Filter Status:
              </label>
              <select
                id={statusFilterId}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#F8F7F4] border border-[#858580] text-xs font-medium"
              >
                <option value="ALL">Semua Status</option>
                <option value="Menunggu Tinjauan">Menunggu Tinjauan</option>
                <option value="Perlu Revisi">Perlu Revisi</option>
                <option value="Disetujui">Disetujui</option>
                <option value="Ditolak">Ditolak</option>
              </select>
            </div>
            <span className="text-xs text-[#595955]">
              Persetujuan publikasi dan pelatihan model AI selalu dicatat terpisah.
            </span>
          </div>

          {!user.isAuthenticated || user.isGuest ? (
            <div className="p-8 rounded-2xl bg-white border border-dashed border-[#858580] text-center space-y-3">
              <p className="text-sm font-semibold text-[#141414]">
                Masuk dengan akun terdaftar untuk mengelola dan mengirimkan kontribusi video.
              </p>
              <p className="text-xs text-[#595955] max-w-md mx-auto">
                Kebijakan privasi dan RLS membatasi riwayat kontribusi agar hanya dapat diakses oleh
                kontributor pemilik serta validator resmi.
              </p>
              <Link
                href="/masuk"
                className="signova-btn-luminous inline-flex items-center px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-medium"
              >
                Masuk ke Akun
              </Link>
            </div>
          ) : filteredContributions.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-dashed border-[#858580] text-center space-y-2">
              <p className="text-sm font-semibold text-[#141414]">
                Belum ada kontribusi pada status ini.
              </p>
              <p className="text-xs text-[#595955]">
                Klik tombol &ldquo;Ajukan Kontribusi Baru&rdquo; untuk memulai pengajuan referensi.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredContributions.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#E7E5E0] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-[#595955]">{item.referenceCode}</span>
                      <span className="text-base font-semibold text-[#141414]">{item.gloss}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#D6E5F5] text-xs font-medium text-[#141414]">
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#595955]">
                      {item.type} : {item.region} : Berkas {item.fileName}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id);
                      setSubView('detail');
                    }}
                    className="px-4 py-2 rounded-full border border-[#858580] text-xs font-medium text-[#141414] hover:bg-[#F8F7F4]"
                  >
                    Lihat Detail & Riwayat
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subView === 'new-form' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-6 max-w-3xl">
          <div className="flex items-center justify-between border-b border-[#E7E5E0] pb-4">
            <button
              type="button"
              onClick={() => setSubView('dashboard')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#343432]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Kembali
            </button>
            <span className="text-xs font-mono text-[#595955]">Tahap {step} dari 6</span>
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/40 text-xs text-[#B91C1C]"
            >
              {formError}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">1. Informasi Kosakata & Sumber</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor={typeSelectId} className="block text-xs font-semibold mb-1">
                    Jenis Kontribusi
                  </label>
                  <select
                    id={typeSelectId}
                    value={contribType}
                    onChange={(e) => setContribType(e.target.value as ContributionItem['type'])}
                    className="w-full px-3 py-2 min-h-[42px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-sm"
                  >
                    <option value="Kosakata Baru">Kosakata Baru</option>
                    <option value="Variasi Isyarat">Variasi Isyarat</option>
                    <option value="Koreksi Referensi">Koreksi Referensi</option>
                  </select>
                </div>

                <div>
                  <label htmlFor={regionId} className="block text-xs font-semibold mb-1">
                    Wilayah Penggunaan (Opsional)
                  </label>
                  <select
                    id={regionId}
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full px-3 py-2 min-h-[42px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-sm"
                  >
                    {REGION_FILTERS.filter((r) => r !== 'Semua Wilayah').map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor={glossId} className="block text-xs font-semibold mb-1">
                  Label Kosakata (Gloss)
                </label>
                <input
                  id={glossId}
                  type="text"
                  value={gloss}
                  onChange={(e) => setGloss(e.target.value)}
                  placeholder="Contoh: APOTEK"
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-sm"
                />
              </div>

              <div>
                <label htmlFor={sourceId} className="block text-xs font-semibold mb-1">
                  Informasi Sumber & Dokumentasi
                </label>
                <input
                  id={sourceId}
                  type="text"
                  value={sourceInfo}
                  onChange={(e) => setSourceInfo(e.target.value)}
                  placeholder="Contoh: Dokumentasi komunitas setempat"
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-sm"
                />
              </div>

              <div>
                <label htmlFor={descId} className="block text-xs font-semibold mb-1">
                  Deskripsi Makna & Penggunaan
                </label>
                <textarea
                  id={descId}
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan arti kosakata dan konteks penggunaannya..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#858580] text-sm"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">2. Unggah Video Referensi</h2>
              <p className="text-xs text-[#595955]">
                Pilih berkas video MP4 atau WebM dengan pencahayaan depan yang merata serta posisi
                wajah dan kedua tangan terlihat utuh.
              </p>

              <label
                htmlFor={videoUploadId}
                className="block p-6 rounded-2xl border-2 border-dashed border-[#858580] bg-[#F8F7F4] text-center"
              >
                <Upload className="w-6 h-6 mx-auto text-[#141414] mb-2" aria-hidden="true" />
                <span className="block text-sm font-semibold text-[#141414]">
                  {videoFileName ? videoFileName : 'Pilih Berkas Video dari Perangkat'}
                </span>
                <span className="block text-xs text-[#595955] mt-1">
                  {videoFileSize || 'Format yang disarankan: MP4 / WebM'}
                </span>
                <input
                  id={videoUploadId}
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              {videoObjectUrl && (
                <video
                  src={videoObjectUrl}
                  width={640}
                  height={360}
                  controls
                  className="w-full rounded-xl bg-black aspect-video object-contain"
                />
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">3. Pemeriksaan Kualitas Teknis Terukur</h2>
              <p className="text-xs text-[#595955]">
                Nilai di bawah dibaca langsung dari metadata berkas video Anda. Pemeriksaan teknis
                tidak memutuskan keabsahan linguistik.
              </p>
              <div className="space-y-2.5">
                {builtQualityMetrics.map((m) => (
                  <div
                    key={m.id}
                    className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-semibold text-[#141414]">{m.label}</span>
                    <span className="font-mono text-[#343432]">{m.measuredValue}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3 text-xs">
              <h2 className="text-lg font-semibold">4. Tinjau Ringkasan Kontribusi</h2>
              <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-1.5">
                <p>
                  <strong>Gloss:</strong> {gloss.toUpperCase() || '-'}
                </p>
                <p>
                  <strong>Jenis & Wilayah:</strong> {contribType} ({region})
                </p>
                <p>
                  <strong>Berkas:</strong> {videoFileName || 'Belum dipilih'} ({videoFileSize})
                </p>
                <p>
                  <strong>Status Teknis Awal:</strong> {overallTechnicalStatus}
                </p>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#16805B]" aria-hidden="true" />
                <h2 className="text-lg font-semibold">5. Persetujuan Independen (Wajib Dipilih Sendiri)</h2>
              </div>
              <p className="text-xs text-[#595955]">
                Kedua kotak di bawah tidak dicentang secara otomatis. Anda dapat menyetujui
                publikasi kamus tanpa harus menyetujui pelatihan model AI.
              </p>

              <label className="flex items-start gap-2.5 p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs">
                <input
                  type="checkbox"
                  checked={publishConsent}
                  onChange={(e) => setPublishConsent(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  <strong>Persetujuan Publikasi Referensi Kamus:</strong> Saya menyetujui video
                  ini ditinjau validator dan ditampilkan sebagai referensi kamus publik Signova jika
                  disetujui.
                </span>
              </label>

              <label className="flex items-start gap-2.5 p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs">
                <input
                  type="checkbox"
                  checked={trainingConsent}
                  onChange={(e) => setTrainingConsent(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  <strong>Persetujuan Opsional Dataset Pelatihan AI:</strong> Saya juga mengizinkan
                  ekstraksi landmark video ini digunakan secara terbatas untuk pelatihan model AI
                  Signova di masa mendatang.
                </span>
              </label>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">6. Kirim untuk Validasi Manusia</h2>
              <p className="text-xs text-[#343432] leading-relaxed">
                Setelah dikirim, kontribusi akan masuk ke Ruang Validator Bahasa. Persetujuan
                validator tidak otomatis mengubah model AI aktif sampai rilis versi model berikutnya
                dievaluasi.
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmitContribution()}
                className="signova-btn-luminous px-6 py-3 min-h-[44px] rounded-full bg-[#141414] text-white text-xs font-semibold disabled:opacity-50"
              >
                {submitting ? 'Mengirim Kontribusi...' : 'Kirim Kontribusi Sekarang'}
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-[#E7E5E0]">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4 | 5 | 6)}
              className="px-4 py-2 rounded-full border border-[#858580] text-xs font-medium disabled:opacity-40"
            >
              Sebelumnya
            </button>
            {step < 6 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(6, s + 1) as 1 | 2 | 3 | 4 | 5 | 6)}
                className="signova-btn-luminous inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#141414] text-white text-xs font-medium"
              >
                Lanjut
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {subView === 'detail' && activeContribution && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E7E5E0]">
            <button
              type="button"
              onClick={() => setSubView('dashboard')}
              className="inline-flex items-center gap-1.5 text-xs font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Kembali ke Daftar
            </button>
            <span className="px-3 py-1 rounded-full bg-[#D6E5F5] text-xs font-semibold">
              {activeContribution.status}
            </span>
          </div>

          <div>
            <div className="text-xs font-mono text-[#595955]">{activeContribution.referenceCode}</div>
            <h2 className="text-2xl font-semibold mt-1">{activeContribution.gloss}</h2>
            <p className="text-sm text-[#343432] mt-2">{activeContribution.description}</p>
            {activeContribution.validatorNotes && (
              <div className="mt-3 p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs">
                <strong>Catatan Validator:</strong> {activeContribution.validatorNotes}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold">Riwayat Revisi</div>
            {activeContribution.revisionHistory.map((rev, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-[#F8F7F4] text-xs">
                <span className="font-mono text-[#595955]">{rev.date}</span> :{' '}
                <strong>{rev.actor}</strong> : {rev.note}
              </div>
            ))}
          </div>

          {activeContribution.status === 'Perlu Revisi' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await resubmitContribution(
                  activeContribution.id,
                  revisionFileName || activeContribution.fileName,
                  revisionNote || 'Revisi telah diunggah ulang.'
                );
                setRevisionNote('');
              }}
              className="pt-4 border-t border-[#E7E5E0] space-y-3"
            >
              <label htmlFor={revisionInputId} className="block text-xs font-semibold">
                Kirim Ulang Catatan Revisi
              </label>
              <input
                id={revisionInputId}
                type="text"
                value={revisionNote}
                onChange={(e) => setRevisionNote(e.target.value)}
                placeholder="Jelaskan perbaikan yang dilakukan..."
                className="w-full px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs"
              />
              <button
                type="submit"
                className="signova-btn-luminous inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-medium"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Kirim Ulang untuk Tinjauan
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
