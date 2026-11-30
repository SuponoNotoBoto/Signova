export interface SpeechResult {
  supported: boolean;
  voiceName: string | null;
  isIndonesianVoice: boolean;
  message: string;
}

let activeAudioElement: HTMLAudioElement | null = null;

export function selectIndonesianVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const exactId = voices.find(
    (v) => v.lang.toLowerCase() === 'id-id' || v.lang.toLowerCase().startsWith('id-')
  );
  if (exactId) return exactId;

  const byLangId = voices.find((v) => v.lang.toLowerCase() === 'id');
  if (byLangId) return byLangId;

  const byNameIndonesia = voices.find((v) => v.name.toLowerCase().includes('indonesia'));
  if (byNameIndonesia) return byNameIndonesia;

  return null;
}

function playFallbackSpeechSynthesis(text: string, rate: number) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const chosen = selectIndonesianVoice(synth.getVoices());
  if (chosen) {
    utter.voice = chosen;
    utter.lang = chosen.lang;
  } else {
    utter.lang = 'id-ID';
  }
  utter.rate = rate;
  synth.speak(utter);
}

export function speakIndonesian(text: string, rate = 1.0): SpeechResult {
  const clean = text.trim();
  if (!clean) {
    return {
      supported: true,
      voiceName: null,
      isIndonesianVoice: false,
      message: 'Tidak ada teks untuk dibacakan.',
    };
  }

  if (typeof window === 'undefined') {
    return {
      supported: false,
      voiceName: null,
      isIndonesianVoice: false,
      message: 'Sintesis suara hanya berjalan di peramban.',
    };
  }

  if (activeAudioElement) {
    activeAudioElement.pause();
    activeAudioElement = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }

  // Use native local Indonesian voice if available on the user's OS/browser
  const voices = 'speechSynthesis' in window ? window.speechSynthesis.getVoices() : [];
  const localIndonesian = selectIndonesianVoice(voices);
  if (localIndonesian) {
    playFallbackSpeechSynthesis(clean, rate);
    return {
      supported: true,
      voiceName: localIndonesian.name,
      isIndonesianVoice: true,
      message: `Membacakan (${localIndonesian.name}): "${clean}"`,
    };
  }

  // Otherwise stream native Indonesian audio via /api/tts so Windows without ID voice pack still speaks Indonesian clearly
  try {
    const audio = new Audio(`/api/tts?text=${encodeURIComponent(clean)}`);
    audio.playbackRate = Math.min(2.0, Math.max(0.5, rate));
    activeAudioElement = audio;
    audio.onerror = () => {
      playFallbackSpeechSynthesis(clean, rate);
    };
    void audio.play().catch(() => {
      playFallbackSpeechSynthesis(clean, rate);
    });
    return {
      supported: true,
      voiceName: 'Signova Suara Indonesia',
      isIndonesianVoice: true,
      message: `Membacakan (Bahasa Indonesia): "${clean}"`,
    };
  } catch {
    playFallbackSpeechSynthesis(clean, rate);
    return {
      supported: true,
      voiceName: null,
      isIndonesianVoice: false,
      message: `Membacakan: "${clean}"`,
    };
  }
}
