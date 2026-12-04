'use client';

import React from 'react';
import { Mic, MicOff } from 'lucide-react';

interface VoiceInputButtonProps {
  isListening: boolean;
  onClick: () => void;
  label?: string;
  compact?: boolean;
  className?: string;
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  isListening,
  onClick,
  label = 'Suara ke Teks',
  compact = false,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isListening}
      aria-label={isListening ? `Hentikan ${label}` : label}
      title={isListening ? `Hentikan ${label}` : label}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border text-xs font-medium transition ${
        isListening
          ? 'bg-[#B91C1C] text-white border-[#B91C1C] animate-pulse'
          : 'bg-white text-[#141414] border-[#858580] hover:bg-[#F8F7F4]'
      } ${compact ? 'px-3 py-2 min-h-[38px]' : 'px-3.5 py-2 min-h-[40px]'} ${className}`}
    >
      {isListening ? (
        <>
          <MicOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Hentikan</span>
        </>
      ) : (
        <>
          <Mic className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};
