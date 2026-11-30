import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  Camera,
  CheckCircle2,
  Columns2,
  Flag,
  GraduationCap,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useSignova } from '../../context/SignovaContext';
import {
  DICTIONARY_CATEGORY_TREE,
  REGION_FILTERS,
  VocabularyEntry,
} from '../../data/signovaData';
import {
  collectSubtreeCategoryIds,
  findCategoryNodeById,
  flattenCategoryTree,
} from '../../lib/dataStructures';
import { CameraSystemState, CameraWorkspace } from '../shared/CameraWorkspace';
import { VerifiedReferencePlayer } from '../shared/VerifiedReferencePlayer';

type VisualSearchOutcome =
  | 'candidates'
  | 'low_confidence'
  | 'no_candidate'
  | 'unknown_sign'
  | 'reference_unavailable';

export const LensModule: React.FC = () => {
  const {
    lensTab,
    setLensTab,
    vocabulary,
    bookmarks,
    toggleBookmark,
    selectedVocabId,
    setSelectedVocabId,
    compareVocabIds,
    setCompareVocabIds,
    startPracticeForVocab,
  } = useSignova();

  // Dictionary Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');
  const [selectedRegion, setSelectedRegion] = useState<string>('Semua Wilayah');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  // Visual Search States
  const [isCapturingVisual, setIsCapturingVisual] = useState(false);
  const [isProcessingVisual, setIsProcessingVisual] = useState(false);
  const [cameraState, setCameraState] = useState<CameraSystemState>('ready');
  const [visualOutcome, setVisualOutcome] = useState<VisualSearchOutcome>('candidates');

  // Detail Variant & Report Modal
  const [activeVariantId, setActiveVariantId] = useState<string>('MAIN');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  // Flatten Category Tree via Recursion
  const flattenedCategories = useMemo(
    () => flattenCategoryTree(DICTIONARY_CATEGORY_TREE),
    []
  );

  const allowedCategoryIds = useMemo(() => {
    if (selectedCategoryId === 'ALL') return null;
    const node = findCategoryNodeById(DICTIONARY_CATEGORY_TREE, selectedCategoryId);
    return node ? collectSubtreeCategoryIds(node) : [selectedCategoryId];
  }, [selectedCategoryId]);

  const filteredVocabulary = useMemo(() => {
    return vocabulary.filter((entry) => {
      if (onlyBookmarked && !bookmarks.includes(entry.id)) return false;
      if (allowedCategoryIds && !allowedCategoryIds.includes(entry.categoryId)) return false;
      if (selectedRegion !== 'Semua Wilayah' && entry.region !== selectedRegion) return false;
      if (selectedLetter !== 'ALL' && !entry.title.toUpperCase().startsWith(selectedLetter)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.gloss.toLowerCase().includes(q) ||
          entry.description.toLowerCase().includes(q) ||
          entry.categoryLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [
    vocabulary,
    onlyBookmarked,
    bookmarks,
    allowedCategoryIds,
    selectedRegion,
    selectedLetter,
    searchQuery,
  ]);

  const alphabetLetters = useMemo(() => {
    const set = new Set(vocabulary.map((v) => v.title.charAt(0).toUpperCase()));
    return Array.from(set).sort();
  }, [vocabulary]);

  const currentDetailEntry: VocabularyEntry =
    vocabulary.find((v) => v.id === selectedVocabId) || vocabulary[0];

  const visualCandidateEntries = useMemo(() => {
    const picks = [
      { entry: vocabulary[0], score: 0.84 }, // TERIMA KASIH
      { entry: vocabulary[10], score: 0.61 }, // MAAF
      { entry: vocabulary[3], score: 0.49 }, // BELAJAR
    ].filter((x) => Boolean(x.entry));

    if (visualOutcome === 'low_confidence') {
      return picks.map((p) => ({ ...p, score: Number((p.score - 0.38).toFixed(2)) }));
    }
    return picks;
  }, [vocabulary, visualOutcome]);

  const triggerVisualCaptureSimulation = (next: boolean) => {
    setIsCapturingVisual(next);
    if (!next) {
      setIsProcessingVisual(true);
      window.setTimeout(() => {
        setIsProcessingVisual(false);
      }, 450);
    }
  };

  const compareLeft = vocabulary.find((v) => v.id === compareVocabIds[0]) || vocabulary[0];
  const compareRight = vocabulary.find((v) => v.id === compareVocabIds[1]) || vocabulary[3];

  return (
    <div className="space-y-6">
      {/* Header & Two Prominent Search Modes */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E7E5E0]">
        <div>
          <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#DCD3F4] text-[#141414] text-xs font-semibold">
            Signova Lens
          </span>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#141414] mt-1.5">
            Kamus & Penemuan Visual BISINDO
          </h1>
          <p className="text-sm text-[#747470]">
            Perpustakaan video referensi Bahasa Isyarat Indonesia lintas wilayah dengan pencarian kata maupun kamera.
          </p>
        </div>

        {/* Prominent Search Mode Switcher */}
        <div className="inline-flex flex-wrap bg-white border border-[#E7E5E0] rounded-full p-1 self-start gap-1">
          <button
            type="button"
            onClick={() => setLensTab('dictionary')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition ${
              lensTab === 'dictionary'
                ? 'bg-[#141414] text-white'
                : 'text-[#343432] hover:bg-[#F8F7F4]'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Cari dengan Kata
          </button>
          <button
            type="button"
            onClick={() => setLensTab('visual-search')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition ${
              lensTab === 'visual-search'
                ? 'bg-[#DCD3F4] text-[#141414]'
                : 'text-[#343432] hover:bg-[#F8F7F4]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Cari dengan Isyarat
          </button>
          <button
            type="button"
            onClick={() => setLensTab('compare')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition ${
              lensTab === 'compare'
                ? 'bg-[#141414] text-white'
                : 'text-[#343432] hover:bg-[#F8F7F4]'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            Bandingkan
          </button>
        </div>
      </div>

      {/* =====================================================================
          MODE 1: BISINDO DICTIONARY (CARI DENGAN KATA)
         ===================================================================== */}
      {lensTab === 'dictionary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Knowledge-Library Sidebar (Recursive Category Tree + Region Filter) */}
          <aside className="lg:col-span-4 xl:col-span-3 bg-white border border-[#E7E5E0] rounded-2xl p-4 space-y-5">
            <div>
              <div className="text-xs font-semibold text-[#141414] mb-2">
                Hierarki Kategori Kosakata
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId('ALL')}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium ${
                    selectedCategoryId === 'ALL'
                      ? 'bg-[#DCD3F4] text-[#141414] font-semibold'
                      : 'text-[#343432] hover:bg-[#F8F7F4]'
                  }`}
                >
                  Semua Kategori ({vocabulary.length})
                </button>
                {flattenedCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    style={{ paddingLeft: `${12 + cat.depth * 14}px` }}
                    className={`w-full text-left pr-3 py-1.5 rounded-lg text-xs transition ${
                      selectedCategoryId === cat.id
                        ? 'bg-[#DCD3F4] text-[#141414] font-semibold'
                        : cat.depth === 0
                          ? 'font-semibold text-[#141414] hover:bg-[#F8F7F4]'
                          : 'text-[#747470] hover:text-[#141414] hover:bg-[#F8F7F4]'
                    }`}
                  >
                    {cat.depth > 0 ? `↳ ${cat.label}` : cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E7E5E0]">
              <label
                htmlFor="dict-region-filter"
                className="block text-xs font-semibold text-[#141414] mb-1.5"
              >
                Filter Wilayah (Opsional)
              </label>
              <select
                id="dict-region-filter"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-medium"
              >
                {REGION_FILTERS.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[#747470] mt-1.5">
                Default adalah “Semua Wilayah”. Filter wilayah tidak membatasi standar bahasa nasional.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E7E5E0]">
              <button
                type="button"
                onClick={() => setOnlyBookmarked((v) => !v)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-medium transition ${
                  onlyBookmarked
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-[#F8F7F4] text-[#343432] border-[#E7E5E0]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Bookmark className="w-3.5 h-3.5" />
                  Hanya Bookmark Tersimpan
                </span>
                <span className="font-mono">{bookmarks.length}</span>
              </button>
            </div>
          </aside>

          {/* Right Knowledge Library Entries */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            {/* Search Bar & Alphabetical Index */}
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#747470] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kosakata BISINDO, makna, atau konteks penggunaan..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[11px] text-[#747470] mr-1.5">Abjad:</span>
                <button
                  type="button"
                  onClick={() => setSelectedLetter('ALL')}
                  className={`px-2 py-0.5 rounded text-xs font-mono ${
                    selectedLetter === 'ALL'
                      ? 'bg-[#141414] text-white'
                      : 'bg-[#F8F7F4] text-[#343432]'
                  }`}
                >
                  Semua
                </button>
                {alphabetLetters.map((letter) => (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => setSelectedLetter(letter)}
                    className={`w-6 h-6 rounded text-xs font-mono ${
                      selectedLetter === letter
                        ? 'bg-[#141414] text-white'
                        : 'bg-[#F8F7F4] text-[#343432] hover:bg-[#E7E5E0]'
                    }`}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>

            {/* Editorial Knowledge-Library List */}
            {filteredVocabulary.length === 0 ? (
              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-8 text-center space-y-3">
                <div className="text-base font-semibold text-[#141414]">
                  Kosakata tidak ditemukan pada filter aktif
                </div>
                <p className="text-xs text-[#747470] max-w-md mx-auto">
                  Coba setel ulang filter wilayah ke “Semua Wilayah” atau gunakan pencarian visual kamera jika Anda mengetahui gerakannya.
                </p>
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategoryId('ALL');
                      setSelectedRegion('Semua Wilayah');
                      setSelectedLetter('ALL');
                      setOnlyBookmarked(false);
                    }}
                    className="px-4 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium"
                  >
                    Reset Filter
                  </button>
                  <button
                    type="button"
                    onClick={() => setLensTab('visual-search')}
                    className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-semibold"
                  >
                    Cari dengan Isyarat
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-[#E7E5E0] rounded-2xl divide-y divide-[#E7E5E0]">
                {filteredVocabulary.map((entry) => {
                  const isSaved = bookmarks.includes(entry.id);
                  return (
                    <article
                      key={entry.id}
                      className="p-5 hover:bg-[#FAFAF8] transition flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-semibold text-[#141414]">
                            {entry.title}
                          </h2>
                          <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#F8F7F4] border border-[#E7E5E0] text-[#343432]">
                            {entry.gloss}
                          </span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                              entry.validationStatus === 'Terverifikasi Manusia'
                                ? 'bg-[#16805B]/12 text-[#16805B]'
                                : 'bg-[#A16207]/15 text-[#A16207]'
                            }`}
                          >
                            {entry.validationStatus}
                          </span>
                        </div>

                        <p className="text-sm text-[#343432] leading-relaxed">
                          {entry.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#747470]">
                          <span>Kategori: {entry.categoryLabel}</span>
                          <span>• Wilayah: {entry.region}</span>
                          <span>• Sumber: {entry.sourceAttribution}</span>
                          {entry.variants.length > 0 && (
                            <span className="text-[#141414] font-medium">
                              • +{entry.variants.length} variasi referensi
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleBookmark(entry.id)}
                          aria-label={isSaved ? 'Hapus bookmark' : 'Simpan bookmark'}
                          className={`p-2 rounded-full border transition ${
                            isSaved
                              ? 'bg-[#DCD3F4] border-[#141414]/20 text-[#141414]'
                              : 'bg-white border-[#E7E5E0] text-[#747470] hover:text-[#141414]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setCompareVocabIds([entry.id, compareVocabIds[1] === entry.id ? vocabulary[0].id : compareVocabIds[1]]);
                            setLensTab('compare');
                          }}
                          className="px-3 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium text-[#343432] hover:bg-[#F8F7F4]"
                        >
                          Bandingkan
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedVocabId(entry.id);
                            setActiveVariantId('MAIN');
                            setLensTab('detail');
                          }}
                          className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-semibold hover:bg-[#2A2A28]"
                        >
                          Buka Video Referensi
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE 2: AI VISUAL DICTIONARY SEARCH (CARI DENGAN ISYARAT)
         ===================================================================== */}
      {lensTab === 'visual-search' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6">
            <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
              Pencarian Visual Berbasis Kamera (Top-k Kandidat)
            </span>
            <h2 className="font-serif text-[34px] sm:text-[42px] leading-tight text-[#141414] mt-1">
              Temukan isyarat yang ingin{' '}
              <span className="italic">kamu pahami.</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#747470] mt-1 max-w-2xl">
              Peragakan ulang isyarat yang ingin Anda cari artinya. Sistem menampilkan beberapa kandidat referensi teratas untuk Anda bandingkan—kandidat peringkat pertama tidak dijamin selalu benar secara mutlak.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Camera Capture Left */}
            <div className="lg:col-span-5 space-y-4">
              <CameraWorkspace
                moduleAccent="lavender"
                captureLabel="Mulai Rekam Pencarian"
                stopCaptureLabel="Selesai & Cari Kandidat"
                isCapturing={isCapturingVisual}
                onToggleCapture={triggerVisualCaptureSimulation}
                systemState={cameraState}
                onSystemStateChange={setCameraState}
                compact
              />

              {/* Prototype Outcome State Simulator */}
              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 space-y-2.5">
                <div className="text-xs font-semibold text-[#141414]">
                  Simulasi Hasil Pencarian Visual (Prototipe)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['candidates', 'Kandidat Top-k'],
                      ['low_confidence', 'Kepercayaan Rendah'],
                      ['no_candidate', 'Tidak Ada Kandidat Sesuai'],
                      ['unknown_sign', 'Isyarat Tidak Dikenali'],
                      ['reference_unavailable', 'Referensi Belum Tersedia'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setVisualOutcome(id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium ${
                        visualOutcome === id
                          ? 'bg-[#141414] text-white'
                          : 'bg-[#F8F7F4] text-[#343432] border border-[#E7E5E0]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#E7E5E0] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => triggerVisualCaptureSimulation(false)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#343432] hover:text-[#141414]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Ulangi Pencarian
                  </button>
                  <button
                    type="button"
                    onClick={() => setLensTab('dictionary')}
                    className="text-xs font-semibold underline text-[#141414]"
                  >
                    Fallback: Cari dengan Kata →
                  </button>
                </div>
              </div>
            </div>

            {/* Candidate Comparison Results Right */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#141414]">
                    Kandidat Kosakata Referensi
                  </h3>
                  <span className="text-[11px] font-mono text-[#747470]">
                    Top-k GRU / Kemiripan Pola Gerak
                  </span>
                </div>

                {isProcessingVisual ? (
                  <div className="py-12 text-center space-y-2">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#141414]" />
                    <p className="text-xs text-[#747470]">
                      Memproses urutan gerakan terhadap indeks referensi kamus...
                    </p>
                  </div>
                ) : cameraState !== 'ready' ? (
                  <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs text-[#747470]">
                    Status kamera/model belum siap ({cameraState}). Gunakan pencarian kata jika kamera tidak tersedia.
                  </div>
                ) : visualOutcome === 'no_candidate' || visualOutcome === 'unknown_sign' ? (
                  <div className="p-5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-2">
                    <div className="text-sm font-semibold text-[#141414] flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-[#A16207]" />
                      {visualOutcome === 'no_candidate'
                        ? 'Tidak ditemukan kandidat referensi yang cukup mendekati'
                        : 'Isyarat belum terdaftar pada indeks model saat ini'}
                    </div>
                    <p className="text-xs text-[#747470] leading-relaxed">
                      Pastikan seluruh gerakan tangan terlihat di dalam bingkai kamera, atau telusuri kamus menggunakan kata kunci bahasa Indonesia.
                    </p>
                  </div>
                ) : visualOutcome === 'reference_unavailable' ? (
                  <div className="p-5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-2">
                    <div className="text-sm font-semibold text-[#141414]">
                      Label Terdeteksi namun Video Referensi Terverifikasi Belum Tersedia
                    </div>
                    <p className="text-xs text-[#747470]">
                      Kandidat mengarah pada kosakata komunitas yang masih menunggu validasi video referensi manusia.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {visualOutcome === 'low_confidence' && (
                      <div className="p-3 rounded-xl bg-[#A16207]/10 border border-[#A16207]/30 text-xs text-[#A16207]">
                        <strong>Catatan Kepercayaan Rendah:</strong> Kemiripan antar kandidat cukup tipis. Bandingkan video referensi dengan cermat sebelum menyimpulkan makna.
                      </div>
                    )}

                    {visualCandidateEntries.map(({ entry, score }, idx) => (
                      <div
                        key={entry.id}
                        className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#DCD3F4] text-xs font-mono font-semibold">
                              Kandidat #{idx + 1}
                            </span>
                            <span className="text-base font-semibold text-[#141414]">
                              {entry.title} ({entry.gloss})
                            </span>
                          </div>
                          <span className="text-xs font-mono text-[#747470]">
                            Skor Kandidat: {Math.round(score * 100)}%
                          </span>
                        </div>

                        <div className="text-xs text-[#747470]">
                          Wilayah: {entry.region} • Sumber: {entry.sourceAttribution}
                        </div>

                        <VerifiedReferencePlayer entry={entry} compact />

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedVocabId(entry.id);
                              setLensTab('detail');
                            }}
                            className="px-3.5 py-1.5 rounded-full bg-[#141414] text-white text-xs font-semibold"
                          >
                            Lihat Referensi
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCompareVocabIds([visualCandidateEntries[0].entry.id, entry.id]);
                              setLensTab('compare');
                            }}
                            className="px-3.5 py-1.5 rounded-full border border-[#E7E5E0] bg-white text-xs font-medium"
                          >
                            Bandingkan
                          </button>
                          <button
                            type="button"
                            onClick={() => startPracticeForVocab(entry.id)}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F6D8BE] text-[#141414] text-xs font-semibold"
                          >
                            <GraduationCap className="w-3.5 h-3.5" />
                            Latih di Coach
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleBookmark(entry.id)}
                            className="px-3 py-1.5 rounded-full border border-[#E7E5E0] bg-white text-xs"
                          >
                            {bookmarks.includes(entry.id) ? 'Tersimpan' : 'Bookmark'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE 3: VOCABULARY DETAIL (VIDEO-FIRST REFERENCE DETAIL)
         ===================================================================== */}
      {lensTab === 'detail' && (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => setLensTab('dictionary')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#343432] hover:text-[#141414]"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Daftar Kamus
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Video & Sign Variants Left */}
            <div className="lg:col-span-7 space-y-4">
              <VerifiedReferencePlayer
                entry={currentDetailEntry}
                variantLabel={
                  activeVariantId === 'MAIN'
                    ? undefined
                    : currentDetailEntry.variants.find((v) => v.id === activeVariantId)?.label
                }
              />

              {/* Sign Variants Selector */}
              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#141414]">
                  Variasi Isyarat & Catatan Wilayah Opsional
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveVariantId('MAIN')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium border ${
                      activeVariantId === 'MAIN'
                        ? 'bg-[#141414] text-white border-[#141414]'
                        : 'bg-[#F8F7F4] text-[#343432] border-[#E7E5E0]'
                    }`}
                  >
                    Referensi Utama ({currentDetailEntry.region})
                  </button>
                  {currentDetailEntry.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setActiveVariantId(v.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium border ${
                        activeVariantId === v.id
                          ? 'bg-[#141414] text-white border-[#141414]'
                          : 'bg-[#F8F7F4] text-[#343432] border-[#E7E5E0]'
                      }`}
                    >
                      {v.label} • {v.region}
                    </button>
                  ))}
                </div>
                {activeVariantId !== 'MAIN' && (
                  <div className="p-3 rounded-xl bg-[#F8F7F4] text-xs text-[#343432]">
                    {currentDetailEntry.variants.find((v) => v.id === activeVariantId)?.notes}
                  </div>
                )}
              </div>
            </div>

            {/* Metadata, Usage Notes & Actions Right */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono text-[#747470]">
                      {currentDetailEntry.categoryLabel}
                    </span>
                    <h2 className="text-2xl font-bold text-[#141414] mt-0.5">
                      {currentDetailEntry.title} ({currentDetailEntry.gloss})
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(currentDetailEntry.id)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-medium ${
                      bookmarks.includes(currentDetailEntry.id)
                        ? 'bg-[#DCD3F4] border-[#141414]/20 text-[#141414]'
                        : 'border-[#E7E5E0] text-[#343432]'
                    }`}
                  >
                    {bookmarks.includes(currentDetailEntry.id) ? 'Tersimpan' : 'Bookmark'}
                  </button>
                </div>

                <div className="space-y-3 text-sm">
                  <div>
                    <div className="text-xs font-semibold text-[#747470]">Deskripsi Makna</div>
                    <p className="text-[#141414] mt-0.5 leading-relaxed">
                      {currentDetailEntry.description}
                    </p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#747470]">Catatan Penggunaan</div>
                    <p className="text-[#343432] mt-0.5 leading-relaxed">
                      {currentDetailEntry.usageNotes}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E7E5E0] space-y-1.5 text-xs text-[#747470]">
                    <div>
                      <strong className="text-[#343432]">Atribusi Sumber:</strong>{' '}
                      {currentDetailEntry.sourceAttribution}
                    </div>
                    <div>
                      <strong className="text-[#343432]">Informasi Wilayah:</strong>{' '}
                      {currentDetailEntry.region}
                    </div>
                    <div>
                      <strong className="text-[#343432]">Status Validasi:</strong>{' '}
                      {currentDetailEntry.validationStatus}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E7E5E0] flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => startPracticeForVocab(currentDetailEntry.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold"
                  >
                    <GraduationCap className="w-4 h-4" />
                    Latih dengan Coach
                  </button>
                  <button
                    type="button"
                    onClick={() => setLensTab('visual-search')}
                    className="px-3.5 py-2.5 rounded-full border border-[#E7E5E0] text-xs font-medium"
                  >
                    Cari Isyarat Serupa
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReportSubmitted(false);
                      setReportModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2.5 rounded-full text-xs text-[#747470] hover:text-[#B91C1C]"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Laporkan Referensi
                  </button>
                </div>
              </div>

              {/* Related Vocabulary */}
              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#747470] mb-3">
                  Kosakata Terkait
                </h3>
                <div className="flex flex-wrap gap-2">
                  {currentDetailEntry.relatedIds.map((relId) => {
                    const rel = vocabulary.find((v) => v.id === relId);
                    if (!rel) return null;
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => setSelectedVocabId(rel.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-medium text-[#141414] hover:bg-[#EFECE6]"
                      >
                        {rel.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE 4: SIDE-BY-SIDE REFERENCE COMPARISON
         ===================================================================== */}
      {lensTab === 'compare' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E7E5E0] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#141414]">
                Perbandingan Referensi Kosakata Berdampingan
              </h2>
              <p className="text-xs text-[#747470]">
                Amati perbedaan posisi awal, orientasi telapak tangan, dan arah gerakan antar dua entri referensi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Referensi Kiri"
                value={compareVocabIds[0]}
                onChange={(e) => setCompareVocabIds([e.target.value, compareVocabIds[1]])}
                className="px-3 py-1.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-semibold"
              >
                {vocabulary.map((v) => (
                  <option key={v.id} value={v.id}>
                    Kiri: {v.title}
                  </option>
                ))}
              </select>
              <select
                aria-label="Referensi Kanan"
                value={compareVocabIds[1]}
                onChange={(e) => setCompareVocabIds([compareVocabIds[0], e.target.value])}
                className="px-3 py-1.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-semibold"
              >
                {vocabulary.map((v) => (
                  <option key={v.id} value={v.id}>
                    Kanan: {v.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[compareLeft, compareRight].map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-4">
                <VerifiedReferencePlayer entry={item} compact />
                <div className="space-y-2 text-xs">
                  <div className="font-semibold text-sm text-[#141414]">
                    Parameter Gerak: {item.title}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-lg bg-[#F8F7F4]">
                      <span className="text-[#747470] block">Bentuk Tangan</span>
                      <span className="text-[#141414] font-medium">{item.motionParameters.handshape}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#F8F7F4]">
                      <span className="text-[#747470] block">Arah Gerakan</span>
                      <span className="text-[#141414] font-medium">{item.motionParameters.direction}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Report Reference Modal */}
      {reportModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-ref-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
        >
          <div className="bg-white border border-[#E7E5E0] rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 id="report-ref-title" className="text-lg font-semibold text-[#141414]">
              Laporkan Catatan Referensi ({currentDetailEntry.title})
            </h3>
            {reportSubmitted ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-[#16805B]/10 text-xs text-[#16805B] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Laporan diterima untuk ditinjau oleh Validator Bahasa.
                </div>
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="w-full py-2 rounded-full bg-[#141414] text-white text-xs font-semibold"
                >
                  Tutup
                </button>
              </div>
            ) : (
              <>
                <textarea
                  rows={3}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Jelaskan koreksi variasi daerah, deskripsi, atau kualitas video..."
                  className="w-full p-3 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-[#E7E5E0] text-xs"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={!reportReason.trim()}
                    onClick={() => setReportSubmitted(true)}
                    className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-semibold disabled:opacity-40"
                  >
                    Kirim ke Validator
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
