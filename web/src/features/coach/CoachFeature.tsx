'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { resolveModelAvailability } from '@/ai/sign-classifier';
import {
  evaluateMotionSimilarity,
  type MotionEvaluationResult,
} from '@/algorithms/dynamic-time-warping';
import { CameraWorkspace, type CameraSystemState } from '@/components/shared/CameraWorkspace';
import { VerifiedReferencePlayer } from '@/components/shared/VerifiedReferencePlayer';
import { useSignova } from '@/context/SignovaContext';
import { useBrowserSignInference } from '@/hooks/useBrowserSignInference';

type CoachTab = 'overview' | 'lesson' | 'practice' | 'adaptive';
type MotionSimOutcome = 'validated' | 'needs_attention' | 'tracking_poor' | 'unavailable';

export const CoachFeature: React.FC<{
  initialTab?: CoachTab;
  initialVocabId?: string;
}> = ({ initialTab = 'overview', initialVocabId }) => {
  const {
    lessons,
    vocabulary,
    aiModels,
    reviewItems,
    markReviewCompleted,
    rescheduleReviewItem,
    practiceHistory,
    addPracticeHistory,
  } = useSignova();

  const [tab, setTab] = useState<CoachTab>(initialVocabId ? 'practice' : initialTab);
  const [selectedLessonId, setSelectedLessonId] = useState(lessons[0]?.id || 'les-sapaan-dasar');
  const [practiceVocabId, setPracticeVocabId] = useState(
    initialVocabId || vocabulary[0]?.id || 'voc-terima-kasih'
  );

  const [demoCoachMode, setDemoCoachMode] = useState(false);
  const [isPracticing, setIsPracticing] = useState(false);
  const [cameraState, setCameraState] = useState<CameraSystemState>('model_unavailable');
  const [feedbackSimState, setFeedbackSimState] = useState<MotionSimOutcome>('needs_attention');
  const [practiceSavedMsg, setPracticeSavedMsg] = useState<string | null>(null);
  const [skippedLessonIds, setSkippedLessonIds] = useState<string[]>([]);
  const coachModelAvailable = useMemo(
    () => resolveModelAvailability(aiModels).available,
    [aiModels]
  );
  const browserInference = useBrowserSignInference(coachModelAvailable);
  const [liveDtwResult, setLiveDtwResult] = useState<MotionEvaluationResult | null>(null);

  const selectedLesson = lessons.find((l) => l.id === selectedLessonId) || lessons[0];
  const practiceEntry = vocabulary.find((v) => v.id === practiceVocabId) || vocabulary[0];

  const lessonVocabList = useMemo(
    () =>
      (selectedLesson?.vocabularyIds ?? [])
        .map((id) => vocabulary.find((v) => v.id === id))
        .filter((v): v is NonNullable<typeof v> => Boolean(v)),
    [selectedLesson, vocabulary]
  );

  const recommendedLesson =
    lessons.find((l) => !skippedLessonIds.includes(l.id)) || lessons[0];

  const dtwPreview = useMemo(() => {
    const refSeq = [
      [0, 0.2, 0.1],
      [0.3, 0.5, 0.2],
      [0.6, 0.8, 0.3],
    ];
    if (feedbackSimState === 'tracking_poor') {
      return evaluateMotionSimilarity([], refSeq, 'poor');
    }
    if (feedbackSimState === 'validated') {
      return evaluateMotionSimilarity(refSeq, refSeq, 'good');
    }
    return evaluateMotionSimilarity(
      [
        [0.1, 0.1, 0.2],
        [0.6, 0.3, 0.5],
        [0.9, 0.6, 0.4],
      ],
      refSeq,
      'good'
    );
  }, [feedbackSimState]);

  const handleCompletePractice = async () => {
    if (!practiceEntry || !selectedLesson) return;
    const isPoor = feedbackSimState === 'tracking_poor';
    const note = isPoor
      ? 'Sesi dicatat tanpa penalti jadwal karena kualitas pelacakan kamera rendah.'
      : demoCoachMode
        ? `${dtwPreview.note} (Mode Demonstrasi)`
        : 'Sesi latihan mandiri diselesaikan.';

    await addPracticeHistory({
      vocabId: practiceEntry.id,
      gloss: practiceEntry.gloss,
      lessonId: selectedLesson.id,
      lessonTitle: selectedLesson.title,
      note,
      trackingQuality: isPoor ? 'poor' : 'good',
    });
    setPracticeSavedMsg('Catatan latihan berhasil disimpan ke riwayat dan jadwal adaptif.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E7E5E0]">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F6D8BE] text-[#141414] text-xs font-semibold">
            Signova Coach
          </span>
          <h1 className="text-[28px] font-semibold tracking-tight text-[#141414] mt-2">
            Pembelajaran Gerakan & Pengulangan Adaptif
          </h1>
          <p className="text-sm text-[#595955]">
            Bandingkan gerakan Anda berdampingan dengan video referensi tervalidasi. Kendala
            pelacakan kamera tidak dianggap sebagai kesalahan belajar.
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 bg-white border border-[#E7E5E0] p-1 rounded-full self-start">
          {(
            [
              { id: 'overview', label: 'Materi Belajar' },
              { id: 'practice', label: 'Ruang Latihan' },
              { id: 'adaptive', label: 'Jadwal Pengulangan' },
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

      {tab === 'overview' && (
        <div className="space-y-6">
          {recommendedLesson && (
            <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
                  Rekomendasi Materi Berikutnya
                </span>
                <h2 className="text-xl font-semibold text-[#141414] mt-1">
                  {recommendedLesson.title}
                </h2>
                <p className="text-xs text-[#595955] mt-1 max-w-2xl">
                  {recommendedLesson.objective}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSkippedLessonIds((prev) =>
                      prev.length + 1 >= lessons.length ? [] : [...prev, recommendedLesson.id]
                    )
                  }
                  className="px-4 py-2 min-h-[40px] rounded-full border border-[#858580] text-xs font-medium text-[#141414]"
                >
                  Lewati Sementara
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLessonId(recommendedLesson.id);
                    if (recommendedLesson.vocabularyIds[0]) {
                      setPracticeVocabId(recommendedLesson.vocabularyIds[0]);
                    }
                    setTab('practice');
                  }}
                  className="signova-btn-luminous inline-flex items-center gap-1.5 px-5 py-2 min-h-[40px] rounded-full bg-[#141414] text-white text-xs font-medium"
                >
                  Mulai Latihan
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {lessons.map((lesson) => (
              <article
                key={lesson.id}
                className="bg-white border border-[#E7E5E0] rounded-2xl p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F6D8BE] text-xs font-medium text-[#141414]">
                      {lesson.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-[#595955]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {lesson.durationMinutes} menit
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-[#141414] mt-3">{lesson.title}</h2>
                  <p className="text-xs text-[#343432] mt-1.5 leading-relaxed">
                    {lesson.objective}
                  </p>
                  <p className="text-[11px] text-[#595955] mt-2">{lesson.regionalNote}</p>
                </div>

                <div className="pt-3 border-t border-[#E7E5E0] flex items-center justify-between">
                  <span className="text-xs text-[#595955]">
                    {lesson.vocabularyIds.length} kosakata target
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLessonId(lesson.id);
                      if (lesson.vocabularyIds[0]) setPracticeVocabId(lesson.vocabularyIds[0]);
                      setTab('practice');
                    }}
                    className="signova-btn-luminous px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-medium"
                  >
                    Buka Ruang Latihan
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'practice' && practiceEntry && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-[#595955]">
                MODUL: {selectedLesson?.title}
              </div>
              <div className="text-sm font-semibold text-[#141414]">
                Target Kosakata: {practiceEntry.title} ({practiceEntry.gloss})
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {lessonVocabList.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setPracticeVocabId(v.id);
                    setPracticeSavedMsg(null);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                    v.id === practiceEntry.id
                      ? 'bg-[#141414] text-white border-[#141414]'
                      : 'bg-[#F8F7F4] border-[#E7E5E0] text-[#343432]'
                  }`}
                >
                  {v.gloss}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <VerifiedReferencePlayer entry={practiceEntry} />
            <CameraWorkspace
              moduleAccent="peach"
              captureLabel="Mulai Latihan Gerakan"
              stopCaptureLabel="Selesai Peragakan"
              isCapturing={isPracticing}
              onToggleCapture={setIsPracticing}
              systemState={cameraState}
              onSystemStateChange={setCameraState}
              demoModeEnabled={demoCoachMode}
              onToggleDemoMode={setDemoCoachMode}
              onCapturedLandmarks={(seq, stats) => {
                const res = browserInference.evaluateCoachSequence(
                  practiceEntry.gloss,
                  seq,
                  stats.missingRatio
                );
                if (res) {
                  setLiveDtwResult(res);
                  return;
                }
                const quality = stats.missingRatio > 0.4 ? 'poor' : 'good';
                setLiveDtwResult({
                  distance: 0,
                  normalizedDistance: stats.missingRatio,
                  similarityScore: Number((1 - stats.missingRatio).toFixed(2)),
                  status: quality === 'poor' ? 'insufficient_data' : 'aligned',
                  note:
                    quality === 'poor'
                      ? 'Pelacakan tangan kurang stabil selama latihan. Pastikan pencahayaan depan merata.'
                      : `Gerakan terekam stabil (${stats.frameCount} frame, deteksi tangan ${Math.round((1 - stats.missingRatio) * 100)}%). Bandingkan posisi akhir dengan panduan referensi di sebelah kiri.`,
                });
              }}
            />
          </div>

          <section className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#141414]">
                Umpan Balik Gerakan (Perbandingan Temporal DTW)
              </h2>
              {demoCoachMode && (
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'validated', label: 'Selaras (Demo)' },
                      { id: 'needs_attention', label: 'Perlu Penyesuaian (Demo)' },
                      { id: 'tracking_poor', label: 'Pelacakan Rendah' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setFeedbackSimState(st.id)}
                      className={`px-2.5 py-1 rounded text-xs border ${
                        feedbackSimState === st.id
                          ? 'bg-[#141414] text-white border-[#141414]'
                          : 'bg-[#F8F7F4] border-[#E7E5E0]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {!demoCoachMode && !liveDtwResult ? (
              <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs text-[#343432] flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#8A5205] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Analisis gerakan otomatis menunggu ekstraksi landmark dan aturan umpan balik
                  tervalidasi. Anda tetap dapat berlatih mandiri sambil membandingkan video
                  referensi, atau mengaktifkan Mode Demonstrasi di kamera.
                </span>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-2 text-xs">
                <div className="font-semibold text-[#141414]">
                  Hasil DTW:{' '}
                  {(liveDtwResult ?? dtwPreview).status === 'aligned'
                    ? 'Alur gerakan selaras'
                    : (liveDtwResult ?? dtwPreview).status === 'insufficient_data'
                      ? 'Pelacakan tidak memadai'
                      : 'Perlu penyesuaian urutan/arah'}
                </div>
                <p className="text-[#343432]">{(liveDtwResult ?? dtwPreview).note}</p>
              </div>
            )}

            {practiceSavedMsg && (
              <div
                role="status"
                className="p-3 rounded-xl bg-[#16805B]/10 border border-[#16805B]/35 text-xs text-[#16805B] flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{practiceSavedMsg}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void handleCompletePractice()}
                className="signova-btn-luminous px-5 py-2.5 min-h-[40px] rounded-full bg-[#141414] text-white text-xs font-medium"
              >
                Catat Sesi Latihan
              </button>
              <button
                type="button"
                onClick={() => {
                  const idx = lessonVocabList.findIndex((v) => v.id === practiceEntry.id);
                  const next = lessonVocabList[(idx + 1) % Math.max(1, lessonVocabList.length)];
                  if (next) setPracticeVocabId(next.id);
                  setPracticeSavedMsg(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-full border border-[#858580] text-xs font-medium text-[#141414]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Kosakata Berikutnya
              </button>
            </div>
          </section>
        </div>
      )}

      {tab === 'adaptive' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#141414]" aria-hidden="true" />
              <h2 className="text-base font-semibold">Jadwal Pengulangan Berjarak</h2>
            </div>

            {reviewItems.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#F8F7F4] border border-dashed border-[#858580] text-center text-xs text-[#595955]">
                Belum ada kosakata di jadwal pengulangan. Masuk dan selesaikan satu sesi latihan di
                Ruang Latihan untuk memulai penjadwalan adaptif.
              </div>
            ) : (
              <div className="space-y-3">
                {reviewItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">{item.gloss}</span>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white border border-[#E7E5E0] text-[#595955]">
                          Interval {item.intervalDays} hari
                        </span>
                      </div>
                      <p className="text-xs text-[#595955] mt-1">{item.reason}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void markReviewCompleted(item.id)}
                        className="signova-btn-luminous px-3 py-1.5 rounded-full bg-[#141414] text-white text-xs font-medium"
                      >
                        Tandai Selesai
                      </button>
                      <button
                        type="button"
                        onClick={() => void rescheduleReviewItem(item.id, 'Dalam 2 hari')}
                        className="px-3 py-1.5 rounded-full border border-[#858580] bg-white text-xs font-medium"
                      >
                        Jadwalkan Ulang
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold">Riwayat Latihan Terakhir</h2>
            {practiceHistory.length === 0 ? (
              <p className="text-xs text-[#595955]">
                Belum ada riwayat sesi latihan yang tercatat.
              </p>
            ) : (
              <div className="space-y-2.5">
                {practiceHistory.map((h) => (
                  <div key={h.id} className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#141414]">{h.gloss}</span>
                      <span className="font-mono text-[#595955]">{h.date}</span>
                    </div>
                    <p className="text-xs text-[#343432] mt-1">{h.note}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
