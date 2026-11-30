import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileVideo,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { useSignova } from '../../context/SignovaContext';
import {
  ContributionItem,
  QualityCheckMetric,
  REGION_FILTERS,
} from '../../data/signovaData';

type CommunityView = 'dashboard' | 'new-form' | 'detail';

export const CommunityModule: React.FC = () => {
  const {
    user,
    contributions,
    addContribution,
    resubmitContribution,
  } = useSignova();

  const [subView, setSubView] = useState<CommunityView>('dashboard');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedContributionId, setSelectedContributionId] = useState<string>(
    contributions[0]?.id || ''
  );

  // 6-Step Contribution Form State
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [contribType, setContribType] = useState<ContributionItem['type']>('Kosakata Baru');
  const [gloss, setGloss] = useState('');
  const [category, setCategory] = useState('Layanan Kesehatan');
  const [region, setRegion] = useState('Umum (Lintas Wilayah)');
  const [description, setDescription] = useState('');
  const [sourceInfo, setSourceInfo] = useState('');
  const [usageNotes, setUsageNotes] = useState('');

  const [videoFileName, setVideoFileName] = useState('');
  const [videoFileSize, setVideoFileSize] = useState('');
  const [videoObjectUrl, setVideoObjectUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [isInspecting, setIsInspecting] = useState(false);
  const [simulatedOverallTech, setSimulatedOverallTech] =
    useState<ContributionItem['overallTechnicalStatus']>('Lolos Pemeriksaan Teknis');

  // Separate Consents — Training consent MUST NOT be checked automatically!
  const [publishConsent, setPublishConsent] = useState(false);
  const [trainingDatasetConsent, setTrainingDatasetConsent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Revision state on detail page
  const [revisionNote, setRevisionNote] = useState('');
  const [revisionFileName, setRevisionFileName] = useState('revisi_pencahayaan_depan_1080p.mp4');

  useEffect(() => {
    return () => {
      if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    };
  }, [videoObjectUrl]);

  const startNewContribution = (presetType: ContributionItem['type']) => {
    setContribType(presetType);
    setGloss('');
    setDescription('');
    setSourceInfo('');
    setUsageNotes('');
    setVideoFileName('');
    setVideoFileSize('');
    if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    setVideoObjectUrl(null);
    setUploadProgress(0);
    setPublishConsent(false);
    setTrainingDatasetConsent(false); // Never pre-checked!
    setFormError(null);
    setStep(1);
    setSubView('new-form');
  };

  const handleVideoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    const url = URL.createObjectURL(file);
    setVideoObjectUrl(url);
    setVideoFileName(file.name);
    setVideoFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    setUploadProgress(100);
  };

  const attachDemoVideoSample = () => {
    setVideoFileName(`bisindo_${(gloss || 'contoh').toLowerCase().replace(/\s+/g, '_')}_1080p.mp4`);
    setVideoFileSize('5.2 MB');
    setUploadProgress(100);
  };

  const runTechnicalQualityCheck = () => {
    setStep(3);
    setIsInspecting(true);
    window.setTimeout(() => {
      setIsInspecting(false);
      setStep(4);
    }, 700);
  };

  const buildSimulatedMetrics = (): QualityCheckMetric[] => {
    const isWarn =
      simulatedOverallTech === 'Perlu Ditinjau' ||
      simulatedOverallTech === 'Disarankan Unggah Ulang';
    const isFail = simulatedOverallTech === 'Pemeriksaan Gagal';

    return [
      {
        id: 'fmt',
        label: 'Format Video',
        status: isFail ? 'fail' : 'pass',
        measuredValue: isFail ? 'Format Tidak Didukung' : 'MP4 (H.264)',
        warningText: isFail ? 'Kontainer video tidak dapat didekode.' : undefined,
        suggestedAction: isFail ? 'Gunakan format MP4 atau WebM standar.' : undefined,
      },
      { id: 'res', label: 'Resolusi', status: 'pass', measuredValue: '1920 × 1080 px' },
      { id: 'dur', label: 'Durasi', status: 'pass', measuredValue: '2.6 detik (Isyarat Terisolasi)' },
      {
        id: 'lgt',
        label: 'Pencahayaan',
        status: isWarn ? 'warning' : 'pass',
        measuredValue: isWarn ? 'Bayangan samping terdeteksi' : 'Merata di area wajah & tangan',
        warningText: isWarn ? 'Kontras bayangan dapat mengurangi visibilitas jari.' : undefined,
        suggestedAction: isWarn ? 'Tambahkan pencahayaan dari arah depan kamera.' : undefined,
      },
      { id: 'shp', label: 'Ketajaman Video', status: 'pass', measuredValue: 'Tajam (Skor Fokus Stabil)' },
      { id: 'fps', label: 'Kontinuitas Frame', status: 'pass', measuredValue: '30 fps tanpa jeda frame' },
      {
        id: 'lmk',
        label: 'Deteksi Landmark',
        status: isWarn ? 'warning' : 'pass',
        measuredValue: isWarn ? 'Jari kiri keluar bingkai sesaat' : 'Kedua tangan & bahu utuh',
        warningText: isWarn ? 'Sebagian gerakan menyentuh batas bawah video.' : undefined,
        suggestedAction: isWarn ? 'Mundur ~15 cm agar ruang gerak dada hingga kepala utuh.' : undefined,
      },
      {
        id: 'mis',
        label: 'Rasio Landmark Hilang',
        status: isWarn ? 'warning' : 'pass',
        measuredValue: isWarn ? '11.5% frame' : '1.2% frame',
      },
      {
        id: 'dup',
        label: 'Potensi Duplikasi',
        status: 'pass',
        measuredValue: 'Variasi baru — tidak ditolak meski belum ada di model aktif',
      },
    ];
  };

  const handleSubmitFinalContribution = () => {
    if (!publishConsent) {
      setFormError('Persetujuan publikasi referensi kamus wajib dicentang untuk mengajukan video.');
      return;
    }
    const newItem: ContributionItem = {
      id: `CTR-2025-0${15 + contributions.length}`,
      type: contribType,
      gloss: gloss.trim().toUpperCase(),
      category,
      region,
      contributorName: user.isGuest ? 'Kontributor Tamu' : user.name,
      sourceInfo: sourceInfo.trim() || 'Dokumentasi Kontributor Komunitas',
      description: description.trim(),
      usageNotes: usageNotes.trim() || 'Digunakan pada percakapan umum.',
      fileName: videoFileName,
      fileSize: videoFileSize,
      submittedAt: 'Baru saja',
      status: 'Menunggu Tinjauan',
      overallTechnicalStatus: simulatedOverallTech,
      publishConsent,
      trainingDatasetConsent,
      validatorNotes: 'Menunggu peninjauan linguistik oleh Validator Bahasa manusia.',
      qualityMetrics: buildSimulatedMetrics(),
      revisionHistory: [
        {
          date: 'Baru saja',
          actor: user.name,
          note: `Mengajukan ${contribType} (${gloss.trim().toUpperCase()}) melalui alur pemeriksaan 6 langkah.`,
        },
      ],
    };
    addContribution(newItem);
    setSelectedContributionId(newItem.id);
    setSubView('detail');
  };

  const filteredContributions = contributions.filter(
    (c) => statusFilter === 'ALL' || c.status === statusFilter
  );
  const activeContribution =
    contributions.find((c) => c.id === selectedContributionId) || contributions[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E7E5E0]">
        <div>
          <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#D6E5F5] text-[#141414] text-xs font-semibold">
            Signova Community
          </span>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#141414] mt-1.5">
            Kontribusi Sumber Daya Bahasa Komunitas
          </h1>
          <p className="text-sm text-[#747470]">
            Dokumentasi kosakata dan variasi wilayah BISINDO secara terstruktur dengan pemeriksaan kualitas teknis AI dan validasi manusia.
          </p>
        </div>

        {subView !== 'dashboard' ? (
          <button
            type="button"
            onClick={() => setSubView('dashboard')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E7E5E0] text-xs font-semibold self-start"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Dasbor Kontribusi
          </button>
        ) : (
          <button
            type="button"
            onClick={() => startNewContribution('Kosakata Baru')}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold self-start"
          >
            <Plus className="w-4 h-4" />
            Ajukan Kontribusi Baru
          </button>
        )}
      </div>

      {/* =====================================================================
          VIEW 1: OVERVIEW, GUIDELINES & CONTRIBUTOR DASHBOARD
         ===================================================================== */}
      {subView === 'dashboard' && (
        <div className="space-y-6">
          {/* Four Contribution Actions + Guidelines */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#141414]">
                Pilih Jenis Kontribusi Referensi
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    ['Kosakata Baru', 'Tambahkan entri kosakata BISINDO yang belum ada di kamus.'],
                    ['Variasi Isyarat', 'Dokumentasikan variasi daerah atau konteks penggunaan lain.'],
                    ['Koreksi Referensi', 'Ajukan perbaikan video atau penjelasan pada entri yang ada.'],
                    ['Laporan Referensi', 'Sampaikan catatan peninjauan terkait atribusi atau akurasi.'],
                  ] as const
                ).map(([typeLabel, desc]) => (
                  <button
                    key={typeLabel}
                    type="button"
                    onClick={() => startNewContribution(typeLabel)}
                    className="p-4 rounded-xl bg-[#F8F7F4] hover:bg-[#EFECE6] border border-[#E7E5E0] text-left transition"
                  >
                    <div className="text-sm font-semibold text-[#141414]">{typeLabel}</div>
                    <p className="text-xs text-[#747470] mt-1 leading-relaxed">{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-3">
              <h2 className="text-base font-semibold text-[#141414]">
                Pedoman Kontribusi & Etika Data
              </h2>
              <ul className="space-y-2 text-xs text-[#343432] leading-relaxed">
                <li>• Terbuka bagi kontributor dari seluruh wilayah Indonesia tanpa memprioritaskan satu kota tertentu.</li>
                <li>• Gunakan latar belakang tenang, cahaya dari depan, serta ruang pandang dari pinggang atas hingga di atas kepala.</li>
                <li>• Variasi wilayah yang belum ada pada model AI aktif <strong>tidak pernah ditolak otomatis</strong> oleh pemeriksa teknis.</li>
                <li>• Persetujuan publikasi kamus dan izin dataset pelatihan AI selalu dipisahkan.</li>
              </ul>
            </div>
          </div>

          {/* Contributor Dashboard Table */}
          <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[#141414]">Kontribusi Saya & Komunitas</h2>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ['ALL', 'Semua'],
                  ['Pemeriksaan Teknis', 'Pemeriksaan Teknis'],
                  ['Menunggu Tinjauan', 'Menunggu Tinjauan'],
                  ['Perlu Revisi', 'Perlu Revisi'],
                  ['Disetujui', 'Disetujui'],
                  ['Ditolak', 'Ditolak'],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setStatusFilter(val)}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      statusFilter === val
                        ? 'bg-[#141414] text-white'
                        : 'bg-[#F8F7F4] text-[#343432] border border-[#E7E5E0]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E7E5E0] text-[#747470] font-mono uppercase">
                    <th className="py-3 pr-4">ID</th>
                    <th className="py-3 pr-4">Kosakata</th>
                    <th className="py-3 pr-4">Jenis & Wilayah</th>
                    <th className="py-3 pr-4">Kualitas Teknis</th>
                    <th className="py-3 pr-4">Status Validasi</th>
                    <th className="py-3 text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5E0]">
                  {filteredContributions.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAFAF8]">
                      <td className="py-3.5 pr-4 font-mono text-[#747470]">{item.id}</td>
                      <td className="py-3.5 pr-4 font-semibold text-sm text-[#141414]">
                        {item.gloss}
                      </td>
                      <td className="py-3.5 pr-4 text-[#343432]">
                        {item.type} • <span className="text-[#747470]">{item.region}</span>
                      </td>
                      <td className="py-3.5 pr-4">{item.overallTechnicalStatus}</td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-semibold ${
                            item.status === 'Disetujui'
                              ? 'bg-[#16805B]/15 text-[#16805B]'
                              : item.status === 'Perlu Revisi'
                                ? 'bg-[#A16207]/15 text-[#A16207]'
                                : item.status === 'Ditolak'
                                  ? 'bg-[#B91C1C]/15 text-[#B91C1C]'
                                  : 'bg-[#D6E5F5] text-[#141414]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedContributionId(item.id);
                            setSubView('detail');
                          }}
                          className="font-semibold text-[#141414] underline underline-offset-4"
                        >
                          Detail & Laporan
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          VIEW 2: 6-STEP CONTRIBUTION FORM + AI DATASET QUALITY ASSISTANT
         ===================================================================== */}
      {subView === 'new-form' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Stepper Indicator */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pb-5 border-b border-[#E7E5E0]">
            {[
              [1, '01 Detail'],
              [2, '02 Unggah Video'],
              [3, '03 Cek Teknis'],
              [4, '04 Laporan AI'],
              [5, '05 Persetujuan'],
              [6, '06 Kirim'],
            ].map(([num, label]) => (
              <div
                key={num}
                className={`px-3 py-2 rounded-xl text-xs font-mono ${
                  step === num
                    ? 'bg-[#141414] text-white font-semibold'
                    : step > Number(num)
                      ? 'bg-[#D6E5F5] text-[#141414]'
                      : 'bg-[#F8F7F4] text-[#747470]'
                }`}
              >
                {label}
              </div>
            ))}
          </div>

          {formError && (
            <div className="p-3.5 rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/30 text-xs text-[#B91C1C]">
              {formError}
            </div>
          )}

          {/* STEP 1: Contribution Details */}
          {step === 1 && (
            <div className="space-y-4 max-w-2xl">
              <h2 className="text-lg font-semibold text-[#141414]">
                Langkah 1 — Detail Kosakata & Sumber
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Jenis Kontribusi</label>
                  <select
                    value={contribType}
                    onChange={(e) => setContribType(e.target.value as ContributionItem['type'])}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
                  >
                    <option value="Kosakata Baru">Kosakata Baru</option>
                    <option value="Variasi Isyarat">Variasi Isyarat</option>
                    <option value="Koreksi Referensi">Koreksi Referensi</option>
                    <option value="Laporan Referensi">Laporan Referensi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Label Kosakata *</label>
                  <input
                    type="text"
                    value={gloss}
                    onChange={(e) => setGloss(e.target.value)}
                    placeholder="Contoh: RUMAH SAKIT"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Kategori</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Wilayah (Opsional)</label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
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
                <label className="block text-xs font-semibold mb-1">Deskripsi Makna *</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan arti kosakata dan konteks pemakaiannya..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Informasi Sumber Referensi *</label>
                  <input
                    type="text"
                    value={sourceInfo}
                    onChange={(e) => setSourceInfo(e.target.value)}
                    placeholder="Contoh: Komunitas Tuli setempat / penutur asli"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Catatan Penggunaan</label>
                  <input
                    type="text"
                    value={usageNotes}
                    onChange={(e) => setUsageNotes(e.target.value)}
                    placeholder="Catatan ekspresi atau arah gerakan..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
                  />
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!gloss.trim() || !description.trim()) {
                      setFormError('Label kosakata dan deskripsi makna wajib diisi.');
                      return;
                    }
                    setFormError(null);
                    setStep(2);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold"
                >
                  Lanjut ke Unggah Video
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Video Upload */}
          {step === 2 && (
            <div className="space-y-5 max-w-2xl">
              <h2 className="text-lg font-semibold text-[#141414]">
                Langkah 2 — Unggah Rekaman Video Referensi
              </h2>

              {!videoFileName ? (
                <div className="border-2 border-dashed border-[#E7E5E0] rounded-2xl p-8 text-center space-y-3 bg-[#F8F7F4]">
                  <Upload className="w-7 h-7 mx-auto text-[#343432]" />
                  <div className="text-sm font-semibold">
                    Pilih berkas video MP4/WebM dari perangkat Anda
                  </div>
                  <p className="text-xs text-[#747470]">
                    Rekomendasi: 720p–1080p, durasi 1.5–6 detik untuk satu isyarat terisolasi.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                    <label className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-semibold cursor-pointer">
                      Pilih Berkas Video
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoFileUpload}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={attachDemoVideoSample}
                      className="px-4 py-2 rounded-full bg-white border border-[#E7E5E0] text-xs font-medium"
                    >
                      Gunakan Sampel Video Prototipe
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-4">
                  {videoObjectUrl ? (
                    <video
                      src={videoObjectUrl}
                      controls
                      className="w-full max-h-[260px] rounded-xl bg-black"
                    />
                  ) : (
                    <div className="h-44 rounded-xl bg-[#191A1C] text-[#F8F7F4] flex flex-col items-center justify-center p-4 text-center">
                      <FileVideo className="w-7 h-7 text-[#D6E5F5] mb-2" />
                      <div className="text-sm font-medium">{videoFileName}</div>
                      <div className="text-xs text-[#A6A49E]">
                        Pratinjau sampel video prototipe siap diperiksa
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-[#141414]">{videoFileName}</span>{' '}
                      <span className="text-[#747470]">({videoFileSize})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="px-3 py-1.5 rounded-lg bg-white border border-[#E7E5E0] cursor-pointer font-medium">
                        Ganti Video
                        <input
                          type="file"
                          accept="video/*"
                          onChange={handleVideoFileUpload}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setVideoFileName('');
                          setVideoFileSize('');
                          if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
                          setVideoObjectUrl(null);
                          setUploadProgress(0);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E5E0] bg-white text-[#B91C1C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>

                  {/* Upload Progress */}
                  <div>
                    <div className="flex justify-between text-[11px] font-mono text-[#747470] mb-1">
                      <span>PROGRES UNGGAH</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white overflow-hidden">
                      <div
                        className="h-full bg-[#16805B]"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 rounded-full border border-[#E7E5E0] text-xs font-medium"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={!videoFileName}
                  onClick={runTechnicalQualityCheck}
                  className="px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold disabled:opacity-40"
                >
                  Jalankan Pemeriksaan Kualitas Teknis →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Processing Quality Check */}
          {step === 3 && (
            <div className="py-12 text-center space-y-3">
              <Loader2 className="w-7 h-7 animate-spin mx-auto text-[#141414]" />
              <h2 className="text-base font-semibold">
                AI Dataset Quality Assistant sedang memeriksa metadata & landmark video...
              </h2>
              <p className="text-xs text-[#747470]">
                Memeriksa resolusi, kontinuitas frame, pencahayaan, dan keterbacaan tangan.
              </p>
            </div>
          )}

          {/* STEP 4: Review AI Dataset Quality Assistant Report */}
          {step === 4 && !isInspecting && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-mono uppercase text-[#747470]">
                    Laporan Demonstrasi AI Dataset Quality Assistant
                  </span>
                  <h2 className="text-lg font-semibold text-[#141414] mt-0.5">
                    Hasil Inspeksi Teknis Video ({videoFileName})
                  </h2>
                  <p className="text-xs text-[#747470]">
                    Pemeriksaan teknis membantu memastikan kejelasan visual dan tidak menggantikan validasi bahasa oleh manusia.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-[11px] text-[#747470]">Uji Status Laporan:</label>
                  <select
                    value={simulatedOverallTech}
                    onChange={(e) =>
                      setSimulatedOverallTech(
                        e.target.value as ContributionItem['overallTechnicalStatus']
                      )
                    }
                    className="text-xs px-2.5 py-1.5 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0] font-medium"
                  >
                    <option value="Lolos Pemeriksaan Teknis">Lolos Pemeriksaan Teknis</option>
                    <option value="Perlu Ditinjau">Perlu Ditinjau</option>
                    <option value="Disarankan Unggah Ulang">Disarankan Unggah Ulang</option>
                    <option value="Pemeriksaan Gagal">Pemeriksaan Gagal</option>
                  </select>
                </div>
              </div>

              {/* Overall Banner */}
              <div
                className={`p-4 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                  simulatedOverallTech === 'Lolos Pemeriksaan Teknis'
                    ? 'bg-[#16805B]/10 border-[#16805B]/30 text-[#16805B]'
                    : simulatedOverallTech === 'Pemeriksaan Gagal'
                      ? 'bg-[#B91C1C]/10 border-[#B91C1C]/30 text-[#B91C1C]'
                      : 'bg-[#A16207]/10 border-[#A16207]/30 text-[#A16207]'
                }`}
              >
                <span>Status Keseluruhan: {simulatedOverallTech}</span>
                <button
                  type="button"
                  onClick={runTechnicalQualityCheck}
                  className="inline-flex items-center gap-1 underline"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Periksa Ulang
                </button>
              </div>

              {/* 9 Technical Checks Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {buildSimulatedMetrics().map((m) => (
                  <div
                    key={m.id}
                    className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-semibold text-[#141414]">
                      <span>{m.label}</span>
                      {m.status === 'pass' && <CheckCircle2 className="w-3.5 h-3.5 text-[#16805B]" />}
                      {m.status === 'warning' && <AlertTriangle className="w-3.5 h-3.5 text-[#A16207]" />}
                      {m.status === 'fail' && <XCircle className="w-3.5 h-3.5 text-[#B91C1C]" />}
                    </div>
                    <div className="font-mono text-[11px] text-[#343432]">{m.measuredValue}</div>
                    {m.warningText && <p className="text-[#A16207]">{m.warningText}</p>}
                    {m.suggestedAction && (
                      <p className="text-[#747470]">Saran: {m.suggestedAction}</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2.5 rounded-full border border-[#E7E5E0] text-xs font-medium"
                >
                  Tinjau / Unggah Ulang Video
                </button>
                <button
                  type="button"
                  disabled={simulatedOverallTech === 'Pemeriksaan Gagal'}
                  onClick={() => setStep(5)}
                  className="px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold disabled:opacity-40"
                >
                  Lanjutkan ke Persetujuan Lisensi →
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: Separate Consents */}
          {step === 5 && (
            <div className="space-y-5 max-w-2xl">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#16805B]" />
                <h2 className="text-lg font-semibold text-[#141414]">
                  Langkah 5 — Persetujuan Publikasi & Dataset Terpisah
                </h2>
              </div>

              <div className="space-y-3">
                <label className="flex items-start gap-3 p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={publishConsent}
                    onChange={(e) => {
                      setPublishConsent(e.target.checked);
                      setFormError(null);
                    }}
                    className="mt-1"
                  />
                  <div className="text-xs leading-relaxed">
                    <div className="font-semibold text-[#141414]">
                      1. Izin Publikasi Referensi Kamus Terverifikasi (Wajib)
                    </div>
                    <p className="text-[#747470] mt-0.5">
                      Saya memberikan izin agar video ini ditinjau oleh Validator Bahasa dan, apabila disetujui, ditayangkan sebagai referensi publik di Signova Lens serta Coach dengan atribusi sumber.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 rounded-xl bg-white border border-[#E7E5E0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={trainingDatasetConsent}
                    onChange={(e) => setTrainingDatasetConsent(e.target.checked)}
                    className="mt-1"
                  />
                  <div className="text-xs leading-relaxed">
                    <div className="font-semibold text-[#141414]">
                      2. Izin Opsional Penyertaan Dataset Pelatihan AI (Tidak Dicentang Otomatis)
                    </div>
                    <p className="text-[#747470] mt-0.5">
                      Secara opsional, saya mengizinkan ekstraksi landmark dan video ini digunakan dalam dataset pelatihan model pengenalan BISINDO versi mendatang. Anda tetap dapat memublikasikan referensi kamus tanpa mencentang opsi ini.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-4 py-2.5 rounded-full border border-[#E7E5E0] text-xs font-medium"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!publishConsent) {
                      setFormError('Harap centang izin publikasi referensi kamus terlebih dahulu.');
                      return;
                    }
                    setFormError(null);
                    setStep(6);
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold"
                >
                  Tinjau Ringkasan Pengiriman →
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: Submit for Human Validation */}
          {step === 6 && (
            <div className="space-y-5 max-w-2xl">
              <h2 className="text-lg font-semibold text-[#141414]">
                Langkah 6 — Kirim untuk Validasi Manusia
              </h2>
              <div className="p-5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-2 text-xs">
                <div><strong>Kosakata:</strong> {gloss.toUpperCase()} ({contribType})</div>
                <div><strong>Kategori & Wilayah:</strong> {category} • {region}</div>
                <div><strong>Berkas Video:</strong> {videoFileName} ({simulatedOverallTech})</div>
                <div>
                  <strong>Status Persetujuan:</strong> Publikasi Kamus ({publishConsent ? 'Ya' : 'Tidak'}) • Dataset Pelatihan AI ({trainingDatasetConsent ? 'Diizinkan Opsional' : 'Tidak Diizinkan'})
                </div>
              </div>
              <p className="text-xs text-[#747470] leading-relaxed">
                Catatan penting: Persetujuan oleh Validator Bahasa akan menerbitkan video ke perpustakaan referensi, namun <strong>tidak secara otomatis memperbarui model AI pengenalan yang sedang aktif</strong> hingga evaluasi rilis model berikutnya selesai.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="px-4 py-2.5 rounded-full border border-[#E7E5E0] text-xs font-medium"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleSubmitFinalContribution}
                  className="px-6 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold"
                >
                  Kirim ke Antrean Validator Manusia
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          VIEW 3: CONTRIBUTION DETAIL, STATUS & REVISION SUBMISSION
         ===================================================================== */}
      {subView === 'detail' && activeContribution && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-[#747470]">{activeContribution.id}</span>
                  <h2 className="text-xl font-bold text-[#141414]">
                    {activeContribution.gloss} — {activeContribution.type}
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#D6E5F5] text-xs font-semibold text-[#141414]">
                  {activeContribution.status}
                </span>
              </div>

              <div className="h-48 rounded-xl bg-[#191A1C] text-[#F8F7F4] flex flex-col items-center justify-center p-4 text-center">
                <FileVideo className="w-7 h-7 text-[#D6E5F5] mb-2" />
                <div className="text-sm font-medium">{activeContribution.fileName}</div>
                <div className="text-xs text-[#A6A49E] mt-1">
                  Ukuran {activeContribution.fileSize} • Wilayah: {activeContribution.region}
                </div>
              </div>

              <div className="text-xs space-y-1.5 text-[#343432]">
                <div><strong>Deskripsi:</strong> {activeContribution.description}</div>
                <div><strong>Sumber:</strong> {activeContribution.sourceInfo}</div>
                <div>
                  <strong>Izin Tercatat:</strong> Publikasi Kamus: {activeContribution.publishConsent ? 'Aktif' : 'Tidak'} | Dataset Pelatihan AI: {activeContribution.trainingDatasetConsent ? 'Diizinkan' : 'Tidak Diizinkan'}
                </div>
              </div>

              {activeContribution.validatorNotes && (
                <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs">
                  <div className="font-semibold text-[#141414] mb-1">Catatan Validator Bahasa:</div>
                  <p className="text-[#343432] leading-relaxed">{activeContribution.validatorNotes}</p>
                </div>
              )}

              {/* Revision Form when Revision Required */}
              {activeContribution.status === 'Perlu Revisi' && (
                <div className="pt-4 border-t border-[#E7E5E0] space-y-3">
                  <h3 className="text-sm font-semibold text-[#141414]">
                    Unggah Revisi & Ajukan Ulang
                  </h3>
                  <input
                    type="text"
                    value={revisionFileName}
                    onChange={(e) => setRevisionFileName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-mono"
                  />
                  <textarea
                    rows={2}
                    value={revisionNote}
                    onChange={(e) => setRevisionNote(e.target.value)}
                    placeholder="Jelaskan perbaikan yang telah dilakukan (contoh: merekam ulang menghadap cahaya depan)..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      resubmitContribution(
                        activeContribution.id,
                        revisionFileName,
                        revisionNote || 'Perbaikan kualitas pencahayaan video sesuai catatan validator.'
                      );
                      setRevisionNote('');
                    }}
                    className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-semibold"
                  >
                    Kirim Ulang Revisi
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Technical Report & Revision History Right */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#141414]">
                Laporan Teknis ({activeContribution.overallTechnicalStatus})
              </h3>
              <div className="divide-y divide-[#E7E5E0] text-xs">
                {activeContribution.qualityMetrics.map((qm) => (
                  <div key={qm.id} className="py-2 flex items-center justify-between gap-2">
                    <span className="text-[#343432]">{qm.label}</span>
                    <span className="font-mono text-[#141414]">{qm.measuredValue}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#141414]">Riwayat Revisi & Tinjauan</h3>
              <div className="space-y-2.5 text-xs">
                {activeContribution.revisionHistory.map((rev, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                    <div className="flex justify-between text-[11px] text-[#747470]">
                      <span className="font-semibold text-[#343432]">{rev.actor}</span>
                      <span className="font-mono">{rev.date}</span>
                    </div>
                    <p className="text-[#141414] mt-1">{rev.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
