'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Columns2,
  Flag,
  Loader2,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { resolveModelAvailability } from '@/ai/sign-classifier';
import { rankByCosineSimilarity } from '@/algorithms/cosine-similarity';
import {
  collectSubtreeCategoryIds,
  findCategoryNodeById,
  flattenCategoryTree,
} from '@/algorithms/recursive-traversal';
import { CameraWorkspace, type CameraSystemState } from '@/components/shared/CameraWorkspace';
import { VerifiedReferencePlayer } from '@/components/shared/VerifiedReferencePlayer';
import { VoiceInputButton } from '@/components/shared/VoiceInputButton';
import { useSignova } from '@/context/SignovaContext';
import { useToast } from '@/components/shared/ToastProvider';
import { REGION_FILTERS } from '@/data/fallbackData';
import { useBrowserSignInference } from '@/hooks/useBrowserSignInference';
import { useIndonesianSpeechToText } from '@/hooks/useIndonesianSpeechToText';
import { getSignReferenceImage, normalizeGlossForModel } from '@/lib/sign-images';
import type { VocabularyEntry } from '@/types/signova';

type LensTab = 'dictionary' | 'visual-search' | 'detail' | 'compare';
type VisualSearchOutcome = 'candidates' | 'low_confidence' | 'unknown_sign';

export const LensFeature: React.FC<{
  initialTab?: LensTab;
  initialVocabId?: string;
}> = ({ initialTab = 'dictionary', initialVocabId }) => {
  const {
    vocabulary,
    categoryTree,
    bookmarks,
    aiModels,
    toggleBookmark,
    submitVocabularyReport,
  } = useSignova();
  const toast = useToast();

  const handleToggleBookmark = async (vocabId: string, title: string, currentlyBookmarked: boolean) => {
    await toggleBookmark(vocabId);
    if (currentlyBookmarked) {
      toast.info('Dihapus dari markah', title);
    } else {
      toast.success('Disimpan ke markah', title);
    }
  };

  const searchInputId = useId();
  const catFilterId = useId();
  const regFilterId = useId();
  const compareAId = useId();
  const compareBId = useId();
  const reportTextId = useId();

  const [tab, setTab] = useState<LensTab>(initialVocabId ? 'detail' : initialTab);
  const [selectedVocabId, setSelectedVocabId] = useState<string>(
    initialVocabId || vocabulary[0]?.id || 'voc-terima-kasih'
  );
  const [compareVocabIds, setCompareVocabIds] = useState<[string, string]>([
    vocabulary[0]?.id || 'voc-terima-kasih',
    vocabulary[3]?.id || 'voc-belajar',
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchAwake, setSearchAwake] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchTimerRef = useRef<number | null>(null);

  const handleSearchValueChange = (val: string) => {
    setSearchQuery(val);
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    if (!val.trim()) {
      setDebouncedQuery('');
      setIsSearching(false);
      return;
    }
    setSearchAwake(true);
    setIsSearching(true);
    searchTimerRef.current = window.setTimeout(() => {
      setDebouncedQuery(val);
      setIsSearching(false);
      searchTimerRef.current = null;
    }, 300);
  };

  useEffect(() => {
    return () => {
      if (searchTimerRef.current !== null) {
        window.clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  const searchSpeech = useIndonesianSpeechToText((transcript) => {
    handleSearchValueChange(transcript);
  });
  const [selectedCategoryId, setSelectedCategoryId] = useState('ALL');
  const [selectedRegion, setSelectedRegion] = useState('Semua Wilayah');
  const [selectedLetter, setSelectedLetter] = useState('ALL');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const [demoVisualMode, setDemoVisualMode] = useState(false);
  const [isCapturingVisual, setIsCapturingVisual] = useState(false);
  const [isProcessingVisual, setIsProcessingVisual] = useState(false);
  const [cameraState, setCameraState] = useState<CameraSystemState>('model_unavailable');
  const [visualOutcome, setVisualOutcome] = useState<VisualSearchOutcome>('candidates');
  const lensModelAvailable = useMemo(
    () => resolveModelAvailability(aiModels).available,
    [aiModels]
  );
  const browserInference = useBrowserSignInference(lensModelAvailable);
  const [liveVisualCandidates, setLiveVisualCandidates] = useState<Array<{
    item: VocabularyEntry;
    similarity: number;
  }> | null>(null);

  const [activeVariantId, setActiveVariantId] = useState('MAIN');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportStatus, setReportStatus] = useState<string | null>(null);
  const [practiceCameraCapturing, setPracticeCameraCapturing] = useState(false);
  const [practiceCameraState, setPracticeCameraState] = useState<CameraSystemState>('ready');
  const [practiceMatchFeedback, setPracticeMatchFeedback] = useState<{
    matched: boolean;
    supportedInModel: boolean;
    topPrediction: string | null;
    score: number;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!reportModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReportModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reportModalOpen]);

  const flattenedCategories = useMemo(
    () => flattenCategoryTree(categoryTree),
    [categoryTree]
  );

  const allowedCategoryIds = useMemo(() => {
    if (selectedCategoryId === 'ALL') return null;
    const node = findCategoryNodeById(categoryTree, selectedCategoryId);
    return node ? collectSubtreeCategoryIds(node) : [selectedCategoryId];
  }, [categoryTree, selectedCategoryId]);

  const filteredVocabulary = useMemo(() => {
    return vocabulary.filter((entry) => {
      if (onlyBookmarked && !bookmarks.includes(entry.id)) return false;
      if (allowedCategoryIds && !allowedCategoryIds.includes(entry.categoryId)) return false;
      if (selectedRegion !== 'Semua Wilayah') {
        const matchesMain = entry.region === selectedRegion;
        const matchesVar = entry.variants.some((v) => v.region === selectedRegion);
        if (!matchesMain && !matchesVar) return false;
      }
      if (selectedLetter !== 'ALL' && !entry.gloss.startsWith(selectedLetter)) return false;
      if (debouncedQuery.trim()) {
        const q = debouncedQuery.trim().toLowerCase();
        return (
          entry.gloss.toLowerCase().includes(q) ||
          entry.title.toLowerCase().includes(q) ||
          entry.description.toLowerCase().includes(q)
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
    debouncedQuery,
  ]);

  const activeEntry: VocabularyEntry =
    vocabulary.find((v) => v.id === selectedVocabId) || vocabulary[0];

  const visualCandidates = useMemo(() => {
    if (!demoVisualMode && liveVisualCandidates && liveVisualCandidates.length > 0) {
      return liveVisualCandidates;
    }
    const queryVec = [0.9, 0.25, 0.65, 0.4];
    const entriesWithVectors = vocabulary.slice(0, 6).map((item, idx) => ({
      item,
      embedding: [1 - idx * 0.14, 0.2 + idx * 0.08, 0.6 - idx * 0.09, 0.35],
    }));
    return rankByCosineSimilarity(queryVec, entriesWithVectors, 3, 0.2);
  }, [vocabulary, demoVisualMode, liveVisualCandidates]);

  const activeVariant =
    activeVariantId === 'MAIN'
      ? null
      : activeEntry?.variants.find((v) => v.id === activeVariantId) ?? null;

  const compareEntryA = vocabulary.find((v) => v.id === compareVocabIds[0]) || vocabulary[0];
  const compareEntryB = vocabulary.find((v) => v.id === compareVocabIds[1]) || vocabulary[1] || vocabulary[0];

  const runVisualSearchCapture = () => {
    setIsProcessingVisual(true);
    window.setTimeout(() => {
      setIsProcessingVisual(false);
    }, 350);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E7E5E0]">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCD3F4] text-[#141414] text-xs font-semibold">
            Signova Lens
          </span>
          <h1 className="text-[28px] font-semibold tracking-tight text-[#141414] mt-2">
            Kamus BISINDO & Pencarian Visual
          </h1>
          <p className="text-sm text-[#595955]">
            Telusuri kosakata BISINDO lintas wilayah, bandingkan variasi daerah, atau cari referensi
            melalui kamera.
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 bg-white border border-[#E7E5E0] p-1 rounded-full self-start">
          {(
            [
              { id: 'dictionary', label: 'Cari dengan Kata' },
              { id: 'visual-search', label: 'Cari dengan Isyarat' },
              { id: 'compare', label: 'Bandingkan Varian' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 min-h-[38px] rounded-full text-xs font-medium transition ${
                tab === t.id ? 'bg-[#141414] text-white' : 'text-[#343432] hover:bg-[#F8F7F4]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'dictionary' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-5">
              <label htmlFor={searchInputId} className="block text-xs font-semibold mb-1.5">
                Cari Kosakata atau Arti
              </label>
              <div className="flex items-center gap-2">
                <div
                  className={`signova-search-shell ${
                    searchAwake || searchQuery.length > 0 ? 'is-awake flex-1' : 'shrink-0'
                  }`}
                >
                  <div className="signova-search-ring h-full w-full">
                    <div className="relative h-full w-full rounded-full bg-[#F8F7F4] flex items-center overflow-hidden">
                      <button
                        type="button"
                        onClick={() => {
                          setSearchAwake(true);
                          window.setTimeout(() => searchInputRef.current?.focus(), 60);
                        }}
                        aria-label="Buka kolom pencarian kosakata"
                        className="w-[41px] h-[41px] shrink-0 inline-flex items-center justify-center rounded-full text-[#141414] hover:bg-white/70 transition"
                      >
                        {isSearching ? (
                          <Loader2 className="w-4 h-4 animate-spin text-[#141414]" aria-hidden="true" />
                        ) : (
                          <Search className="w-4 h-4 text-[#141414]" aria-hidden="true" />
                        )}
                      </button>

                      <input
                        ref={searchInputRef}
                        id={searchInputId}
                        type="text"
                        value={searchQuery}
                        onFocus={() => setSearchAwake(true)}
                        onBlur={() => {
                          if (!searchQuery.trim()) setSearchAwake(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') {
                            handleSearchValueChange('');
                            setSearchAwake(false);
                            e.currentTarget.blur();
                          }
                        }}
                        onChange={(e) => handleSearchValueChange(e.target.value)}
                        placeholder="Contoh: terima kasih, dokter, belajar..."
                        className={`bg-transparent text-sm text-[#141414] placeholder:text-[#595955] focus:outline-none transition-opacity duration-200 ${
                          searchAwake || searchQuery.length > 0
                            ? 'w-full pr-2 opacity-100'
                            : 'w-0 p-0 opacity-0 pointer-events-none'
                        }`}
                      />

                      {(searchAwake || searchQuery.length > 0) && (
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            handleSearchValueChange('');
                            setSearchAwake(false);
                            searchInputRef.current?.blur();
                          }}
                          aria-label="Bersihkan dan tutup pencarian"
                          className="w-8 h-8 mr-1 shrink-0 inline-flex items-center justify-center rounded-full text-[#595955] hover:text-[#141414] hover:bg-white transition"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}

                      {isSearching && (
                        <div
                          aria-hidden="true"
                          className="absolute bottom-0 left-3 right-3 h-[2px] bg-[#E7E5E0] overflow-hidden rounded-full"
                        >
                          <div className="signova-search-scan h-full w-2/5 bg-[#141414]" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <VoiceInputButton
                  compact
                  isListening={searchSpeech.isListening}
                  onClick={() => {
                    setSearchAwake(true);
                    searchSpeech.toggleListening();
                  }}
                  label="Suara"
                />
              </div>

              {(searchAwake || searchQuery.trim().length > 0 || searchSpeech.statusNote) && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                  {isSearching ? (
                    <span role="status" className="text-[#141414] font-medium">
                      Mencari kosakata...
                    </span>
                  ) : debouncedQuery.trim() ? (
                    <span
                      role="status"
                      className={
                        filteredVocabulary.length > 0
                          ? 'text-[#16805B] font-medium'
                          : 'text-[#595955]'
                      }
                    >
                      {filteredVocabulary.length > 0
                        ? `Ditemukan ${filteredVocabulary.length} kosakata`
                        : `Tidak ada hasil untuk "${debouncedQuery.trim()}"`}
                    </span>
                  ) : (
                    <span className="text-[#595955]">Ketik kata atau arti isyarat</span>
                  )}
                  {searchSpeech.statusNote && (
                    <span role="status" className="text-[#595955]">
                      · {searchSpeech.statusNote}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="md:col-span-3">
              <label htmlFor={catFilterId} className="block text-xs font-semibold mb-1">
                Kategori (Hierarki Pohon)
              </label>
              <select
                id={catFilterId}
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs font-medium"
              >
                <option value="ALL">Semua Kategori</option>
                {flattenedCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.depth > 0 ? `- ${c.label}` : c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor={regFilterId} className="block text-xs font-semibold mb-1">
                Wilayah (Opsional)
              </label>
              <select
                id={regFilterId}
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs font-medium"
              >
                {REGION_FILTERS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="button"
                onClick={() => setOnlyBookmarked((b) => !b)}
                className={`w-full py-2 min-h-[40px] rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                  onlyBookmarked
                    ? 'bg-[#DCD3F4] border-[#141414] text-[#141414]'
                    : 'bg-white border-[#858580] text-[#141414]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                Markah ({bookmarks.length})
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {['ALL', 'B', 'D', 'H', 'I', 'M', 'P', 'S', 'T', 'U'].map((ltr) => (
              <button
                key={ltr}
                type="button"
                onClick={() => setSelectedLetter(ltr)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
                  selectedLetter === ltr
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white text-[#343432] border-[#E7E5E0]'
                }`}
              >
                {ltr === 'ALL' ? 'Semua' : ltr}
              </button>
            ))}
          </div>

          {filteredVocabulary.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-dashed border-[#858580] text-center space-y-2">
              <p className="text-sm font-semibold text-[#141414]">
                {onlyBookmarked
                  ? 'Belum ada kosakata pada daftar markah Anda.'
                  : 'Tidak ada kosakata yang sesuai dengan penyaringan ini.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  handleSearchValueChange('');
                  setSearchAwake(false);
                  setSelectedCategoryId('ALL');
                  setSelectedRegion('Semua Wilayah');
                  setSelectedLetter('ALL');
                  setOnlyBookmarked(false);
                }}
                className="signova-btn-luminous px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-medium"
              >
                Atur Ulang Filter
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 transition-opacity duration-200 ${
                isSearching ? 'opacity-55' : 'opacity-100'
              }`}
            >
              {filteredVocabulary.map((entry) => {
                const isBookmarked = bookmarks.includes(entry.id);
                const thumbUrl = getSignReferenceImage(entry.gloss);
                return (
                  <article
                    key={entry.id}
                    className="bg-white border border-[#E7E5E0] rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      {thumbUrl && (
                        <div className="mb-3 rounded-xl overflow-hidden border border-[#E7E5E0] bg-[#141414]">
                          <img
                            src={thumbUrl}
                            width={480}
                            height={270}
                            alt={`Contoh gambar isyarat ${entry.title}`}
                            className="w-full h-36 object-cover"
                          />
                        </div>
                      )}
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#DCD3F4]/70 text-[11px] font-medium text-[#141414]">
                          {entry.categoryLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleToggleBookmark(entry.id, entry.title, isBookmarked)}
                          aria-label={isBookmarked ? `Hapus markah ${entry.title}` : `Simpan markah ${entry.title}`}
                          className="p-1.5 rounded-lg border border-[#E7E5E0] text-[#141414]"
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                      <h2 className="text-lg font-semibold text-[#141414] mt-3">{entry.title}</h2>
                      <div className="text-xs font-mono text-[#595955]">{entry.gloss}</div>
                      <p className="text-xs text-[#343432] mt-2 leading-relaxed line-clamp-3">
                        {entry.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E7E5E0] flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#595955] truncate">{entry.region}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVocabId(entry.id);
                          setActiveVariantId('MAIN');
                          setPracticeMatchFeedback(null);
                          setTab('detail');
                        }}
                        className="font-semibold text-[#141414] underline shrink-0"
                      >
                        Lihat Detail
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'visual-search' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 space-y-4">
            <CameraWorkspace
              moduleAccent="lavender"
              captureLabel="Tangkap Isyarat untuk Dicari"
              stopCaptureLabel="Proses Pencarian Visual"
              isCapturing={isCapturingVisual}
              onToggleCapture={(next) => {
                setIsCapturingVisual(next);
                if (!next) runVisualSearchCapture();
              }}
              systemState={cameraState}
              onSystemStateChange={setCameraState}
              demoModeEnabled={demoVisualMode}
              onToggleDemoMode={setDemoVisualMode}
              detectedOverlay={
                liveVisualCandidates && liveVisualCandidates[0]
                  ? {
                      gloss: liveVisualCandidates[0].item.gloss,
                      confidence: liveVisualCandidates[0].similarity,
                      subtitle: 'Kandidat Teratas',
                    }
                  : null
              }
              onCapturedLandmarks={(seq, stats) => {
                if (stats.missingRatio > 0.65) {
                  setCameraState('no_hand');
                  return;
                }
                if (browserInference.runtimeAvailable) {
                  const predicted = browserInference.classifySequence(seq, 5);
                  const matched = predicted
                    .map((cand) => {
                      const entry = vocabulary.find(
                        (v) => v.gloss.toUpperCase() === cand.gloss.toUpperCase()
                      );
                      return entry ? { item: entry, similarity: cand.score } : null;
                    })
                    .filter((x): x is { item: VocabularyEntry; similarity: number } => Boolean(x));
                  setLiveVisualCandidates(matched);
                }
              }}
            />

            {demoVisualMode && (
              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono text-[#595955]">
                  Hasil Simulasi Kemiripan (Cosine Similarity):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'candidates', label: 'Kandidat Teratas' },
                      { id: 'low_confidence', label: 'Keyakinan Rendah' },
                      { id: 'unknown_sign', label: 'Isyarat Belum Dikenali' },
                    ] as const
                  ).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setVisualOutcome(o.id)}
                      className={`px-3 py-1 rounded-md text-xs border ${
                        visualOutcome === o.id
                          ? 'bg-[#141414] text-white border-[#141414]'
                          : 'bg-[#F8F7F4] border-[#E7E5E0] text-[#343432]'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="xl:col-span-5 bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#141414]">
              Kandidat Referensi Terdekat (Top-k)
            </h2>

            {isProcessingVisual ? (
              <div className="p-6 text-center text-xs text-[#595955] flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Menghitung kemiripan fitur gerakan...
              </div>
            ) : !demoVisualMode && !(browserInference.runtimeAvailable && liveVisualCandidates) ? (
              <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-3 text-xs text-[#343432]">
                <p>
                  Model ekstraksi vektor visual untuk pencarian kamera langsung belum dipublikasikan.
                  Aktifkan Mode Demonstrasi pada panel kamera untuk meninjau alur kandidat Top-k,
                  atau gunakan pencarian teks kamus.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDemoVisualMode(true);
                      setCameraState('ready');
                    }}
                    className="signova-btn-luminous px-3.5 py-2 rounded-full bg-[#141414] text-white font-medium"
                  >
                    Aktifkan Mode Demonstrasi
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('dictionary')}
                    className="px-3.5 py-2 rounded-full border border-[#858580] text-[#141414] font-medium"
                  >
                    Cari dengan Kata
                  </button>
                </div>
              </div>
            ) : visualOutcome === 'unknown_sign' ? (
              <div className="p-4 rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/30 space-y-2 text-xs">
                <div className="font-semibold text-[#B91C1C]">Isyarat belum dikenali.</div>
                <p className="text-[#343432]">
                  Variasi isyarat ini mungkin belum tersedia dalam cakupan model saat ini. Silakan
                  gunakan pencarian kata di kamus untuk menemukan isyarat terkait.
                </p>
                <button
                  type="button"
                  onClick={() => setVisualOutcome('candidates')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#858580] text-[#141414]"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  Ulangi
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {visualOutcome === 'low_confidence' && (
                  <div className="p-3 rounded-xl bg-[#8A5205]/10 border border-[#8A5205]/30 text-xs text-[#8A5205]">
                    Tingkat kemiripan rendah. Bandingkan beberapa kandidat berikut dengan hati-hati.
                  </div>
                )}
                {visualCandidates.map((cand, idx) => (
                  <div
                    key={cand.item.id}
                    className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#DCD3F4] text-xs font-mono font-semibold">
                          #{idx + 1}
                        </span>
                        <span className="text-sm font-semibold">{cand.item.title}</span>
                      </div>
                      <span className="text-xs font-mono text-[#595955]">
                        Kemiripan {(cand.similarity * 100).toFixed(0)}% (Demo)
                      </span>
                    </div>
                    <p className="text-xs text-[#595955]">{cand.item.region}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVocabId(cand.item.id);
                          setTab('detail');
                        }}
                        className="text-xs font-semibold underline text-[#141414]"
                      >
                        Buka Detail Referensi
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCompareVocabIds([cand.item.id, vocabulary[0]?.id || cand.item.id]);
                          setTab('compare');
                        }}
                        className="text-xs font-medium text-[#343432] underline"
                      >
                        Bandingkan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'detail' && activeEntry && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setTab('dictionary')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#343432] hover:text-[#141414]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Kembali ke Kamus
            </button>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  void handleToggleBookmark(
                    activeEntry.id,
                    activeEntry.title,
                    bookmarks.includes(activeEntry.id)
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#858580] bg-white text-xs font-medium"
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${bookmarks.includes(activeEntry.id) ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                {bookmarks.includes(activeEntry.id) ? 'Tersimpan' : 'Simpan Markah'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReportStatus(null);
                  setReportModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#858580] bg-white text-xs font-medium text-[#B91C1C]"
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                Laporkan Referensi
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-4">
              <VerifiedReferencePlayer
                entry={activeEntry}
                variantLabel={activeVariant ? `${activeVariant.label} (${activeVariant.region})` : activeEntry.region}
                videoUrl={activeVariant?.videoStoragePath}
              />

              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#141414]">
                    Coba &amp; Verifikasi Gerakan Ini
                  </h2>
                  <span className="text-[11px] font-mono text-[#595955]">
                    {browserInference.runtimeAvailable ? 'Model Aktif' : 'Deteksi Tangan'}
                  </span>
                </div>
                <p className="text-xs text-[#595955]">
                  Nyalakan kamera dan tirukan contoh gerakan di atas untuk melihat apakah isyarat
                  Anda sudah sesuai dengan kosakata <strong>{activeEntry.title}</strong>.
                </p>

                {practiceMatchFeedback && (
                  <div
                    role="status"
                    className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                      practiceMatchFeedback.matched
                        ? 'bg-[#16805B]/12 border-[#16805B]/45 text-[#16805B]'
                        : 'bg-[#F8F7F4] border-[#E7E5E0] text-[#343432]'
                    }`}
                  >
                    {practiceMatchFeedback.matched ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#8A5205]" aria-hidden="true" />
                    )}
                    <div>
                      <div className="font-semibold">{practiceMatchFeedback.message}</div>
                      {practiceMatchFeedback.topPrediction && (
                        <div className="text-[11px] font-mono mt-0.5 opacity-85">
                          Terdeteksi model: {practiceMatchFeedback.topPrediction} (
                          {Math.round(practiceMatchFeedback.score * 100)}%)
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <CameraWorkspace
                  compact
                  moduleAccent="lavender"
                  isCapturing={practiceCameraCapturing}
                  onToggleCapture={setPracticeCameraCapturing}
                  systemState={practiceCameraState}
                  onSystemStateChange={setPracticeCameraState}
                  detectedOverlay={
                    practiceMatchFeedback?.topPrediction
                      ? {
                          gloss: practiceMatchFeedback.topPrediction,
                          confidence: practiceMatchFeedback.score,
                          subtitle: practiceMatchFeedback.matched ? 'Gerakan Cocok' : 'Terdeteksi',
                        }
                      : null
                  }
                  onLiveSlidingWindow={(seq, stats) => {
                    if (stats.missingRatio > 0.85) {
                      setPracticeCameraState('no_hand');
                      return;
                    }
                    setPracticeCameraState('ready');
                    const targetGloss = normalizeGlossForModel(activeEntry.gloss);
                    const modelLabels = browserInference.metadata?.labels ?? [];
                    const supportedInModel = modelLabels.includes(targetGloss);

                    if (browserInference.runtimeAvailable && supportedInModel) {
                      const preds = browserInference.classifySequence(seq, 5);
                      const dtw = browserInference.evaluateCoachSequence(
                        targetGloss,
                        seq,
                        stats.missingRatio
                      );
                      const targetPredIdx = preds.findIndex(
                        (p) => normalizeGlossForModel(p.gloss) === targetGloss
                      );
                      const targetScore = targetPredIdx >= 0 ? preds[targetPredIdx].score : 0;
                      const matchedByClassifier = targetPredIdx >= 0 && targetPredIdx < 3 && targetScore >= 0.2;
                      const matchedByDtw = dtw?.status === 'aligned';
                      const matched = matchedByClassifier || Boolean(matchedByDtw);

                      setPracticeMatchFeedback({
                        matched,
                        supportedInModel: true,
                        topPrediction: preds[0]?.gloss ?? null,
                        score: matchedByClassifier ? targetScore : preds[0]?.score ?? 0,
                        message: matched
                          ? `Berhasil! Gerakan Anda sesuai dengan isyarat "${activeEntry.title}".`
                          : `Belum cocok dengan "${activeEntry.title}". Sesuaikan posisi tangan dengan contoh gambar.`,
                      });
                      return;
                    }

                    setPracticeMatchFeedback({
                      matched: stats.missingRatio <= 0.4,
                      supportedInModel: false,
                      topPrediction: null,
                      score: Number((1 - stats.missingRatio).toFixed(2)),
                      message:
                        stats.missingRatio <= 0.4
                          ? `Tangan terdeteksi stabil (${Math.round((1 - stats.missingRatio) * 100)}%). Kosakata "${activeEntry.title}" belum masuk 32 kelas model aktif, silakan samakan dengan contoh gambar.`
                          : 'Tangan belum terlihat jelas. Arahkan kedua tangan ke kamera.',
                    });
                  }}
                />
              </div>

              {activeEntry.variants.length > 0 && (
                <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 space-y-2">
                  <div className="text-xs font-semibold text-[#141414]">
                    Variasi Wilayah & Sumber ({activeEntry.variants.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveVariantId('MAIN')}
                      className={`px-3 py-1.5 rounded-lg text-xs border ${
                        activeVariantId === 'MAIN'
                          ? 'bg-[#141414] text-white border-[#141414]'
                          : 'bg-[#F8F7F4] border-[#E7E5E0]'
                      }`}
                    >
                      Referensi Utama ({activeEntry.region})
                    </button>
                    {activeEntry.variants.map((vr) => (
                      <button
                        key={vr.id}
                        type="button"
                        onClick={() => setActiveVariantId(vr.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs border ${
                          activeVariantId === vr.id
                            ? 'bg-[#141414] text-white border-[#141414]'
                            : 'bg-[#F8F7F4] border-[#E7E5E0]'
                        }`}
                      >
                        {vr.label} ({vr.region})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
              <div>
                <span className="text-xs font-mono text-[#595955]">{activeEntry.categoryLabel}</span>
                <h2 className="text-2xl font-semibold text-[#141414] mt-1">{activeEntry.title}</h2>
                <p className="text-sm text-[#343432] mt-2 leading-relaxed">
                  {activeEntry.description}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-2 text-xs">
                <div className="font-semibold text-[#141414]">Parameter Gerakan Referensi</div>
                <p>
                  <strong>Bentuk Tangan:</strong> {activeEntry.motionParameters.handshape}
                </p>
                <p>
                  <strong>Posisi:</strong> {activeEntry.motionParameters.position}
                </p>
                <p>
                  <strong>Orientasi:</strong> {activeEntry.motionParameters.orientation}
                </p>
                <p>
                  <strong>Arah:</strong> {activeEntry.motionParameters.direction}
                </p>
                <p>
                  <strong>Urutan:</strong> {activeEntry.motionParameters.sequence}
                </p>
              </div>

              <div className="text-xs text-[#595955] space-y-1">
                <p>
                  <strong>Catatan Penggunaan:</strong> {activeEntry.usageNotes}
                </p>
                <p>
                  <strong>Atribusi Sumber:</strong> {activeEntry.sourceAttribution}
                </p>
              </div>
            </div>
          </div>

          {reportModalOpen && (
            <div
              className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-label="Laporkan Ketidaksesuaian Referensi"
            >
              <div className="bg-white rounded-2xl border border-[#E7E5E0] max-w-md w-full p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold">Laporkan Referensi {activeEntry.gloss}</h3>
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(false)}
                    aria-label="Tutup dialog laporan"
                    className="p-1.5 rounded-lg border border-[#E7E5E0]"
                  >
                    <AlertCircle className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await submitVocabularyReport(activeEntry.id, reportReason);
                    if (res.ok) {
                      setReportStatus('Laporan Anda telah dicatat untuk ditinjau tim validator.');
                      setReportReason('');
                    } else {
                      setReportStatus(res.error ?? 'Gagal mengirim laporan.');
                    }
                  }}
                  className="space-y-3"
                >
                  <label htmlFor={reportTextId} className="block text-xs font-semibold">
                    Jelaskan Catatan Perbaikan atau Variasi Wilayah
                  </label>
                  <textarea
                    id={reportTextId}
                    rows={3}
                    required
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="Contoh: Di wilayah kami, orientasi awal telapak menghadap samping..."
                    className="w-full p-3 rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs"
                  />
                  {reportStatus && (
                    <p role="status" className="text-xs text-[#16805B]">
                      {reportStatus}
                    </p>
                  )}
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setReportModalOpen(false)}
                      className="px-4 py-2 rounded-full border border-[#858580] text-xs font-medium"
                    >
                      Tutup
                    </button>
                    <button
                      type="submit"
                      className="signova-btn-luminous px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-medium"
                    >
                      Kirim Laporan
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'compare' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label htmlFor={compareAId} className="block text-xs font-semibold mb-1">
                Referensi Kiri
              </label>
              <select
                id={compareAId}
                value={compareVocabIds[0]}
                onChange={(e) => setCompareVocabIds([e.target.value, compareVocabIds[1]])}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs font-medium"
              >
                {vocabulary.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} ({v.gloss})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={compareBId} className="block text-xs font-semibold mb-1">
                Referensi Kanan
              </label>
              <select
                id={compareBId}
                value={compareVocabIds[1]}
                onChange={(e) => setCompareVocabIds([compareVocabIds[0], e.target.value])}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs font-medium"
              >
                {vocabulary.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} ({v.gloss})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {compareEntryA && <VerifiedReferencePlayer entry={compareEntryA} />}
            {compareEntryB && <VerifiedReferencePlayer entry={compareEntryB} />}
          </div>

          <div className="flex items-center gap-2 text-xs text-[#595955]">
            <Columns2 className="w-4 h-4" aria-hidden="true" />
            <span>
              Kemiripan bentuk atau lintasan antar kosakata bukan berarti kesamaan makna semantik.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
