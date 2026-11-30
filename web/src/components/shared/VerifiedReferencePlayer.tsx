'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Info, Pause, Play, RotateCcw } from 'lucide-react';
import { getSignReferenceImage } from '@/lib/sign-images';
import type { VocabularyEntry } from '@/types/signova';

interface VerifiedReferencePlayerProps {
  entry: VocabularyEntry;
  variantLabel?: string;
  videoUrl?: string | null;
  compact?: boolean;
}

export const VerifiedReferencePlayer: React.FC<VerifiedReferencePlayerProps> = (props) => {
  const playerKey = `${props.entry.id}:${props.variantLabel ?? ''}`;
  return <VerifiedReferencePlayerInner key={playerKey} {...props} />;
};

const VerifiedReferencePlayerInner: React.FC<VerifiedReferencePlayerProps> = ({
  entry,
  variantLabel,
  videoUrl,
  compact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [speed, setSpeed] = useState<0.5 | 0.75 | 1>(1);

  const phases =
    entry.movementPhases.length > 0
      ? entry.movementPhases
      : ['Belum ada rincian tahapan gerakan untuk entri ini.'];
  const referenceImage = getSignReferenceImage(entry.gloss);

  useEffect(() => {
    if (!isPlaying || videoUrl) return;
    const intervalMs = Math.round(1100 / speed);
    const timer = window.setInterval(() => {
      setPhaseIndex((prev) => {
        if (prev + 1 >= phases.length) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed, phases.length, videoUrl]);

  return (
    <div className="bg-white border border-[#E7E5E0] rounded-2xl overflow-hidden">
      <div
        className={`relative bg-[#191A1C] text-[#F8F7F4] ${
          compact ? 'p-4 min-h-[190px]' : 'p-6 min-h-[260px]'
        } flex flex-col justify-between`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#16805B]/25 text-[#ECFDF5] border border-[#16805B]/50">
              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              {entry.validationStatus}
            </span>
            <span className="text-[11px] font-mono text-[#C5C2B8]">
              {variantLabel || entry.region}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#C5C2B8]">
            <Clock className="w-3 h-3" aria-hidden="true" />
            {entry.durationSec.toFixed(1)} dtk
          </span>
        </div>

        {videoUrl ? (
          <div className="my-4 rounded-xl overflow-hidden bg-black border border-white/10">
            <video
              src={videoUrl}
              width={960}
              height={540}
              controls
              playsInline
              className="w-full aspect-video object-contain"
            >
              Browser Anda tidak mendukung pemutaran video HTML5.
            </video>
          </div>
        ) : (
          <div className="my-4 space-y-3">
            {referenceImage && (
              <div className="rounded-xl overflow-hidden border border-white/15 bg-black">
                <img
                  src={referenceImage}
                  width={640}
                  height={360}
                  alt={`Contoh gerakan BISINDO untuk ${entry.title}`}
                  className="w-full max-h-[260px] object-cover"
                />
              </div>
            )}
            <div className="py-4 px-4 rounded-xl bg-white/[0.06] border border-white/15">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#DCD3F4] mb-1.5">
                <span>PANDUAN GERAKAN TERVERIFIKASI</span>
              <span>
                TAHAP {phaseIndex + 1} / {phases.length}
              </span>
            </div>
            <div className="text-lg sm:text-xl font-semibold tracking-tight text-white">
              Isyarat: {entry.title} ({entry.gloss})
            </div>
            <p className="text-xs sm:text-sm text-[#E7E5E0] mt-2 leading-relaxed">
              {phases[phaseIndex]}
            </p>

            <div className="grid grid-cols-3 gap-1.5 mt-4">
              {phases.map((phase, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPhaseIndex(idx)}
                  aria-label={`Tahap gerakan ${idx + 1}: ${phase}`}
                  className={`h-2 rounded-full transition ${
                    idx === phaseIndex
                      ? 'bg-[#E5EAAE]'
                      : idx < phaseIndex
                        ? 'bg-white/60'
                        : 'bg-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
          </div>
        )}

        <div className="flex items-start gap-2 text-[11px] text-[#C5C2B8]">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F6D8BE]" aria-hidden="true" />
          <span>
            Media pembelajaran tidak menampilkan gestur sintetis AI. Video referensi asli diunggah
            dari rekaman penutur BISINDO tervalidasi.
          </span>
        </div>
      </div>

      {!videoUrl && (
        <div className="px-4 py-3 bg-[#FAFAF8] border-t border-[#E7E5E0] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full bg-[#141414] text-white text-xs font-medium hover:bg-[#2A2A28] transition"
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {isPlaying ? 'Jeda' : 'Putar Tahapan'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPhaseIndex(0);
                setIsPlaying(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-full border border-[#858580] bg-white text-xs text-[#141414] hover:bg-[#F8F7F4] transition"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Ulangi
            </button>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-xs text-[#595955] mr-1">Kecepatan:</span>
            {([0.5, 0.75, 1] as const).map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setSpeed(rate)}
                className={`px-2.5 py-1.5 min-h-[34px] rounded-md text-xs font-mono transition ${
                  speed === rate
                    ? 'bg-[#141414] text-white'
                    : 'bg-white border border-[#858580] text-[#141414]'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
