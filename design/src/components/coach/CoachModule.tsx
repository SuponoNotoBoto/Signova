import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { useSignova } from '../../context/SignovaContext';
import { CameraSystemState, CameraWorkspace } from '../shared/CameraWorkspace';
import { VerifiedReferencePlayer } from '../shared/VerifiedReferencePlayer';

type MotionFeedbackSimState = 'validated' | 'needs_attention' | 'tracking_poor' | 'unavailable';

export const CoachModule: React.FC = () => {
  const {
    coachTab,
    setCoachTab,
    lessons,
    selectedLessonId,
    setSelectedLessonId,
    practiceVocabId,
    setPracticeVocabId,
    vocabulary,
    reviewItems,
    markReviewCompleted,
    rescheduleReviewItem,
    practiceHistory,
    addPracticeHistory,
  } = useSignova();

  const [isPracticing, setIsPracticing] = useState(false);
  const [cameraState, setCameraState] = useState<CameraSystemState>('ready');
  const [feedbackSimState, setFeedbackSimState] = useState<MotionFeedbackSimState>('needs_attention');
  const [practiceCompletedBanner, setPracticeCompletedBanner] = useState(false);
  const [skippedRecommendation, setSkippedRecommendation] = useState(false);

  const selectedLesson = lessons.find((l) => l.id === selectedLessonId) || lessons[0];
  const practiceEntry = vocabulary.find((v) => v.id === practiceVocabId) || vocabulary[0];

  const lessonVocabList = selectedLesson.vocabularyIds
    .map((id) => vocabulary.find((v) => v.id === id))
    .filter((v): v is NonNullable<typeof v> => Boolean(v));

  const recommendedLesson = skippedRecommendation ? lessons[2] : lessons[1];

  const handleCompletePracticeSession = () => {
    // Poor tracking never penalizes learning performance!
    const summaryNote =
      feedbackSimState === 'tracking_poor'
        ? 'Sesi tercatat tanpa penalti progres karena kendala visibilitas pelacakan kamera.'
        : `Berlatih kosakata ${practiceEntry.gloss} pada modul ${selectedLesson.title}.`;

    addPracticeHistory({
      gloss: practiceEntry.gloss,
      lessonTitle: selectedLesson.title,
      note: summaryNote,
    });

    const matchingReview = reviewItems.find((r) => r.vocabId === practiceEntry.id && r.group === 'today');
    if (matchingReview && feedbackSimState !== 'tracking_poor') {
      markReviewCompleted(matchingReview.id);
    }
    setPracticeCompletedBanner(true);
  };

  const stepToNextExerciseInLesson = () => {
    setPracticeCompletedBanner(false);
    const currentIdx = selectedLesson.vocabularyIds.indexOf(practiceEntry.id);
    const nextId =
      currentIdx >= 0 && currentIdx + 1 < selectedLesson.vocabularyIds.length
        ? selectedLesson.vocabularyIds[currentIdx + 1]
        : selectedLesson.vocabularyIds[0];
    setPracticeVocabId(nextId);
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E7E5E0]">
        <div>
          <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#F6D8BE] text-[#141414] text-xs font-semibold">
            Signova Coach
          </span>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#141414] mt-1.5">
            Pembelajaran Interaktif & Pengulangan Adaptif
          </h1>
          <p className="text-sm text-[#747470]">
            Latihan berbasis perbandingan video referensi, panduan parameter gerakan, dan pengulangan berjarak tanpa gamifikasi berlebihan.
          </p>
        </div>

        <div className="inline-flex flex-wrap bg-white border border-[#E7E5E0] rounded-full p-1 self-start gap-1">
          {(
            [
              ['overview', 'Dasbor Belajar'],
              ['lesson', 'Detail Pelajaran'],
              ['practice', 'Ruang Latihan AI Coach'],
              ['adaptive', 'Jadwal Adaptif'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setPracticeCompletedBanner(false);
                setCoachTab(id);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                coachTab === id
                  ? 'bg-[#141414] text-white'
                  : 'text-[#343432] hover:bg-[#F8F7F4]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* =====================================================================
          TAB 1: LEARNING DASHBOARD (OVERVIEW)
         ===================================================================== */}
      {coachTab === 'overview' && (
        <div className="space-y-6">
          {/* Primary Recommended Action */}
          <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
                Lanjutkan Pembelajaran Utama
              </span>
              <h2 className="font-serif text-[32px] sm:text-[38px] leading-tight text-[#141414]">
                {lessons[0].title}
              </h2>
              <p className="text-sm text-[#343432] leading-relaxed">
                {lessons[0].objective}
              </p>
              <div className="flex items-center gap-4 pt-1 text-xs text-[#747470]">
                <span>Tingkat: {lessons[0].difficulty}</span>
                <span>• Durasi: ~{lessons[0].durationMinutes} menit</span>
                <span>• Progres: {lessons[0].progressPercent}%</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSelectedLessonId(lessons[0].id);
                  setCoachTab('lesson');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#141414] text-white text-xs font-semibold hover:bg-[#2A2A28]"
              >
                Lanjutkan Pelajaran
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPracticeVocabId(lessons[0].vocabularyIds[0]);
                  setCoachTab('practice');
                }}
                className="px-4 py-3 rounded-full bg-[#F6D8BE] text-[#141414] text-xs font-semibold"
              >
                Langsung Berlatih
              </button>
            </div>
          </section>

          {/* Lesson Catalog & Review Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#141414]">
                  Kategori & Modul Pembelajaran
                </h3>
                <span className="text-xs text-[#747470]">
                  {lessons.filter((l) => l.progressPercent === 100).length} dari {lessons.length} selesai
                </span>
              </div>

              <div className="divide-y divide-[#E7E5E0]">
                {lessons.map((les) => (
                  <div
                    key={les.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-[#747470]">{les.category}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-[#F8F7F4] border border-[#E7E5E0]">
                          {les.difficulty}
                        </span>
                        {les.progressPercent === 100 && (
                          <span className="text-[11px] text-[#16805B] font-semibold">
                            Selesai
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-[#141414]">{les.title}</div>
                      <div className="w-48 h-1.5 rounded-full bg-[#F8F7F4] overflow-hidden">
                        <div
                          className="h-full bg-[#141414]"
                          style={{ width: `${les.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLessonId(les.id);
                        setCoachTab('lesson');
                      }}
                      className="px-3.5 py-1.5 rounded-full border border-[#E7E5E0] text-xs font-medium text-[#141414] hover:bg-[#F8F7F4] self-start sm:self-center"
                    >
                      Buka Materi
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Kosakata untuk Diulang & Riwayat Latihan */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#141414]">Kosakata untuk Diulang</h3>
                  <button
                    type="button"
                    onClick={() => setCoachTab('adaptive')}
                    className="text-xs font-semibold underline"
                  >
                    Kelola Jadwal
                  </button>
                </div>
                {reviewItems
                  .filter((r) => r.group === 'today')
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-semibold">{item.gloss}</div>
                        <div className="text-[11px] text-[#747470] mt-0.5">
                          {item.lastFeedbackSummary}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPracticeVocabId(item.vocabId);
                          setCoachTab('practice');
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#141414] text-white text-xs font-medium shrink-0"
                      >
                        Ulangi
                      </button>
                    </div>
                  ))}
              </div>

              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#141414]">Riwayat Latihan Terakhir</h3>
                <div className="divide-y divide-[#E7E5E0]">
                  {practiceHistory.slice(0, 3).map((h) => (
                    <div key={h.id} className="py-2.5 first:pt-0 last:pb-0 text-xs">
                      <div className="flex items-center justify-between font-medium text-[#141414]">
                        <span>{h.gloss}</span>
                        <span className="font-mono text-[11px] text-[#747470]">{h.date}</span>
                      </div>
                      <p className="text-[#747470] mt-0.5">{h.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: LESSON DETAIL
         ===================================================================== */}
      {coachTab === 'lesson' && (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => setCoachTab('overview')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#343432] hover:text-[#141414]"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Dasbor Coach
          </button>

          <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-mono text-[#747470]">
                  <span>{selectedLesson.category}</span>
                  <span>•</span>
                  <span>Tingkat {selectedLesson.difficulty}</span>
                </div>
                <h2 className="text-2xl font-bold text-[#141414]">{selectedLesson.title}</h2>
                <p className="text-sm text-[#343432] leading-relaxed">
                  {selectedLesson.objective}
                </p>
                <p className="text-xs text-[#747470] pt-1">
                  <strong>Catatan Keragaman Wilayah:</strong> {selectedLesson.regionalNote}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPracticeVocabId(selectedLesson.vocabularyIds[0]);
                  setCoachTab('practice');
                }}
                className="px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold"
              >
                Mulai Latihan Pelajaran Ini →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {lessonVocabList.map((entry) => (
              <div key={entry.id} className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-4">
                <VerifiedReferencePlayer entry={entry} compact />
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#141414]">
                      {entry.title} ({entry.gloss})
                    </div>
                    <div className="text-xs text-[#747470]">
                      {entry.variants.length > 0
                        ? `Tersedia ${entry.variants.length} variasi wilayah opsional`
                        : `Referensi: ${entry.region}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPracticeVocabId(entry.id);
                      setCoachTab('practice');
                    }}
                    className="px-4 py-2 rounded-full bg-[#F6D8BE] text-[#141414] text-xs font-semibold"
                  >
                    Latih Kosakata
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: AI SIGN COACH — SIDE-BY-SIDE PRACTICE WORKSPACE
         ===================================================================== */}
      {coachTab === 'practice' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCoachTab('lesson')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#343432] hover:text-[#141414]"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Detail Pelajaran
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="practice-vocab-picker" className="text-xs text-[#747470]">
                Target Kosakata:
              </label>
              <select
                id="practice-vocab-picker"
                value={practiceEntry.id}
                onChange={(e) => {
                  setPracticeCompletedBanner(false);
                  setPracticeVocabId(e.target.value);
                }}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#E7E5E0] text-xs font-semibold"
              >
                {vocabulary.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} ({v.gloss})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Side-by-Side Reference Video (Left) + User Practice Camera (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 space-y-4">
              <VerifiedReferencePlayer entry={practiceEntry} />
              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 text-xs text-[#343432] space-y-1">
                <div className="font-semibold text-[#141414]">
                  Panduan Referensi: {practiceEntry.title}
                </div>
                <p className="text-[#747470]">{practiceEntry.usageNotes}</p>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <CameraWorkspace
                moduleAccent="peach"
                captureLabel="Mulai Latihan"
                stopCaptureLabel="Hentikan Latihan"
                isCapturing={isPracticing}
                onToggleCapture={setIsPracticing}
                systemState={cameraState}
                onSystemStateChange={setCameraState}
              />

              {/* Prototype Motion Feedback State Selector */}
              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#747470]">
                  Uji Kondisi Umpan Balik Gerak (Prototipe):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['needs_attention', 'Perlu Penyesuaian Posisi'],
                      ['validated', 'Selaras Referensi'],
                      ['tracking_poor', 'Pelacakan Terganggu'],
                      ['unavailable', 'Analisis Belum Tersedia'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setFeedbackSimState(id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium ${
                        feedbackSimState === id
                          ? 'bg-[#141414] text-white'
                          : 'bg-[#F8F7F4] text-[#343432] border border-[#E7E5E0]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Integrated Structured 6-Parameter Motion Feedback Panel */}
          <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[#141414]">
                  Panel Umpan Balik Gerakan Terstruktur
                </h3>
                <p className="text-xs text-[#747470]">
                  Panduan visual perbandingan teknis terhadap video referensi—AI tidak menilai kebenaran linguistik mutlak penutur.
                </p>
              </div>
            </div>

            {feedbackSimState === 'unavailable' || cameraState !== 'ready' ? (
              <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs text-[#343432]">
                Analisis parameter gerakan belum tersedia untuk sesi ini. Anda tetap dapat berlatih secara mandiri dengan membandingkan kamera terhadap video referensi di sebelah kiri.
              </div>
            ) : feedbackSimState === 'tracking_poor' ? (
              <div className="p-4 rounded-xl bg-[#A16207]/10 border border-[#A16207]/30 text-xs text-[#A16207] flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Visibilitas Pelacakan Tangan Terganggu:</strong> Sebagian jari berada di luar bingkai atau tertutup bayangan. Sesi dengan kendala pelacakan <strong>tidak pernah dihitung sebagai performa belajar yang buruk</strong> pada jadwal adaptif Anda.
                </div>
              </div>
            ) : (
              <>
                <div className="p-4 rounded-xl bg-[#F6D8BE]/35 border border-[#F6D8BE] text-sm font-medium text-[#141414]">
                  {feedbackSimState === 'needs_attention'
                    ? '“Perhatikan kembali posisi dan orientasi tangan pada video referensi sebelum mengakhiri gerakan.”'
                    : '“Urutan dan arah gerakan sudah selaras dengan tahapan pada video referensi.”'}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {[
                    { label: 'Bentuk tangan', val: practiceEntry.motionParameters.handshape, ok: true },
                    {
                      label: 'Posisi tangan',
                      val:
                        feedbackSimState === 'needs_attention'
                          ? `Periksa kembali: ${practiceEntry.motionParameters.position}`
                          : practiceEntry.motionParameters.position,
                      ok: feedbackSimState === 'validated',
                    },
                    {
                      label: 'Orientasi tangan',
                      val:
                        feedbackSimState === 'needs_attention'
                          ? `Sesuaikan sudut telapak: ${practiceEntry.motionParameters.orientation}`
                          : practiceEntry.motionParameters.orientation,
                      ok: feedbackSimState === 'validated',
                    },
                    { label: 'Arah gerakan', val: practiceEntry.motionParameters.direction, ok: true },
                    { label: 'Urutan gerakan', val: practiceEntry.motionParameters.sequence, ok: true },
                    { label: 'Posisi relatif tubuh', val: practiceEntry.motionParameters.bodyRelative, ok: true },
                  ].map((dim) => (
                    <div key={dim.label} className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                      <div className="flex items-center justify-between font-semibold text-[#141414] mb-1">
                        <span>{dim.label}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded ${
                            dim.ok
                              ? 'bg-[#16805B]/15 text-[#16805B]'
                              : 'bg-[#A16207]/15 text-[#A16207]'
                          }`}
                        >
                          {dim.ok ? 'Sesuai' : 'Tinjau'}
                        </span>
                      </div>
                      <p className="text-[#747470] leading-relaxed">{dim.val}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {practiceCompletedBanner && (
              <div className="p-3.5 rounded-xl bg-[#16805B]/10 border border-[#16805B]/30 text-xs text-[#16805B] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Latihan kosakata {practiceEntry.gloss} telah dicatat pada riwayat pembelajaran Anda.
              </div>
            )}

            {/* Practice Actions */}
            <div className="pt-2 border-t border-[#E7E5E0] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPracticeCompletedBanner(false);
                    setIsPracticing(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Coba Lagi
                </button>
                <button
                  type="button"
                  onClick={stepToNextExerciseInLesson}
                  className="px-4 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium"
                >
                  Latihan Berikutnya →
                </button>
              </div>

              <button
                type="button"
                onClick={handleCompletePracticeSession}
                className="px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold"
              >
                Selesaikan Sesi Latihan
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          TAB 4: AI ADAPTIVE LEARNING & SPACED REPETITION
         ===================================================================== */}
      {coachTab === 'adaptive' && (
        <div className="space-y-6">
          {/* Rule-Based Personalized Next Lesson Recommendation */}
          <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
                  Rekomendasi Pelajaran Berikutnya (Berbasis Aturan Adaptif)
                </span>
                <h2 className="text-xl font-bold text-[#141414]">{recommendedLesson.title}</h2>
                <p className="text-xs text-[#343432] leading-relaxed">
                  <strong>Alasan Rekomendasi:</strong> Anda telah mempelajari kosakata sapaan dasar dan memiliki kosakata <em>BELAJAR</em> pada antrean pengulangan hari ini, sehingga perangkaian kalimat keinginan menjadi langkah lanjutan yang paling relevan.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLessonId(recommendedLesson.id);
                    setCoachTab('lesson');
                  }}
                  className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-semibold"
                >
                  Mulai Rekomendasi
                </button>
                <button
                  type="button"
                  onClick={() => setSkippedRecommendation((v) => !v)}
                  className="px-3.5 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium"
                >
                  Lewati Rekomendasi
                </button>
                <button
                  type="button"
                  onClick={() => setCoachTab('overview')}
                  className="px-3.5 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium"
                >
                  Pilih Pelajaran Lain
                </button>
              </div>
            </div>
          </section>

          {/* Four Structured Spaced Repetition Review Groups */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(
              [
                ['today', 'Perlu Diulang Hari Ini'],
                ['upcoming', 'Akan Datang'],
                ['newly_learned', 'Baru Dipelajari'],
                ['history', 'Riwayat Pengulangan'],
              ] as const
            ).map(([groupKey, groupTitle]) => {
              const groupList = reviewItems.filter((i) => i.group === groupKey);
              return (
                <section
                  key={groupKey}
                  className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#E7E5E0]">
                    <h3 className="text-sm font-semibold text-[#141414]">{groupTitle}</h3>
                    <span className="text-xs font-mono text-[#747470]">{groupList.length} item</span>
                  </div>

                  {groupList.length === 0 ? (
                    <p className="text-xs text-[#747470] py-2">Tidak ada item pada kelompok ini.</p>
                  ) : (
                    <div className="space-y-3">
                      {groupList.map((item) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-[#141414]">{item.gloss}</span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#747470]">
                              <Clock className="w-3 h-3" />
                              {item.dueDateLabel} • Interval {item.intervalDays} hr
                            </span>
                          </div>
                          <p className="text-xs text-[#747470] leading-relaxed">{item.reason}</p>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setPracticeVocabId(item.vocabId);
                                setCoachTab('practice');
                              }}
                              className="px-3 py-1 rounded-full bg-[#141414] text-white text-[11px] font-semibold"
                            >
                              Latih Sekarang
                            </button>
                            {groupKey === 'today' && (
                              <button
                                type="button"
                                onClick={() => rescheduleReviewItem(item.id, 'Dijadwalkan ulang: Besok')}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#E7E5E0] bg-white text-[11px] text-[#343432]"
                              >
                                <Calendar className="w-3 h-3" />
                                Jadwalkan Ulang Besok
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
