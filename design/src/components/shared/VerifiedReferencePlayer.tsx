import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Info, Pause, Play, RotateCcw } from 'lucide-react';
import { VocabularyEntry } from '../../data/signovaData';

interface VerifiedReferencePlayerProps {
  entry: VocabularyEntry;
  variantLabel?: string;
  compact?: boolean;
}

export const VerifiedReferencePlayer: React.FC<VerifiedReferencePlayerProps> = ({
  entry,
  variantLabel,
  compact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [speed, setSpeed] = useState<0.5 | 0.75 | 1>(1);

  useEffect(() => {
    setIsPlaying(false);
    setPhaseIndex(0);
  }, [entry.id, variantLabel]);

  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = Math.round(1100 / speed);
    const timer = window.setInterval(() => {
      setPhaseIndex((prev) => {
        if (prev + 1 >= entry.movementPhases.length) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed, entry.movementPhases.length]);

  return (
    <div className="bg-white border border-[#E7E5E0] rounded-2xl overflow-hidden">
      {/* Area Pratinjau Video Referensi (Bukan gambar gestur AI tidak terverifikasi) */}
      <div
        className={`relative bg-[#191A1C] text-[#F8F7F4] ${
          compact ? 'p-4 min-h-[190px]' : 'p-6 min-h-[260px]'
        } flex flex-col justify-between`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#16805B]/25 text-[#A7F3D0] border border-[#16805B]/40">
              <CheckCircle2 className="w-3 h-3" />
              {entry.validationStatus}
            </span>
            <span className="text-[11px] font-mono text-[#A6A49E]">
              {variantLabel || entry.region}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#A6A49E]">
            <Clock className="w-3 h-3" />
            {entry.durationSec.toFixed(1)} dtk
          </span>
        </div>

        {/* Pusat Informasi Tahapan Gerakan Referensi */}
        <div className="my-4 py-4 px-4 rounded-xl bg-white/[0.05] border border-white/10">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#DCD3F4] mb-1.5">
            <span>PLACEHOLDER VIDEO REFERENSI TERVERIFIKASI</span>
            <span>
              TAHAP {phaseIndex + 1} / {entry.movementPhases.length}
            </span>
          </div>
          <div className="text-lg sm:text-xl font-semibold tracking-tight text-white">
            Isyarat: “{entry.title}” ({entry.gloss})
          </div>
          <p className="text-xs sm:text-sm text-[#E7E5E0] mt-2 leading-relaxed">
            {entry.movementPhases[phaseIndex]}
          </p>

          {/* Indikator progres tahapan gerakan */}
          <div className="grid grid-cols-3 gap-1.5 mt-4">
            {entry.movementPhases.map((phase, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPhaseIndex(idx)}
                aria-label={`Tahap gerakan ${idx + 1}: ${phase}`}
                className={`h-1.5 rounded-full transition ${
                  idx === phaseIndex
                    ? 'bg-[#E5EAAE]'
                    : idx < phaseIndex
                      ? 'bg-white/50'
                      : 'bg-white/15'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-start gap-2 text-[11px] text-[#A6A49E]">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F6D8BE]" />
          <span>
            Prototipe tidak menampilkan gestur hasil rekayasa AI sebagai materi ajar. Produksi memuat rekaman penutur BISINDO tervalidasi.
          </span>
        </div>
      </div>

      {/* Kontrol Pemutaran */}
      <div className="px-4 py-3 bg-[#FAFAF8] border-t border-[#E7E5E0] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#141414] text-white text-xs font-medium hover:bg-[#2A2A28] transition"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Jeda' : 'Putar Referensi'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPhaseIndex(0);
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E7E5E0] bg-white text-xs text-[#343432] hover:bg-[#F8F7F4] transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ulangi
          </button>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-[11px] text-[#747470] mr-1">Kecepatan:</span>
          {([0.5, 0.75, 1] as const).map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => setSpeed(rate)}
              className={`px-2 py-1 rounded-md text-xs font-mono transition ${
                speed === rate
                  ? 'bg-[#141414] text-white'
                  : 'bg-white border border-[#E7E5E0] text-[#343432]'
              }`}
            >
              {rate}×
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
