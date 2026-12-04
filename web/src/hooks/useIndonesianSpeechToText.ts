'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface BrowserSpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: () => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
}

type BrowserSpeechRecognitionCtor = new () => BrowserSpeechRecognitionInstance;

export function useIndonesianSpeechToText(onTranscript: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognitionInstance | null>(null);
  const onTranscriptRef = useRef(onTranscript);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors if already stopped
      }
      recognitionRef.current = null;
    };
  }, []);

  const toggleListening = useCallback(() => {
    setStatusNote(null);

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
      setIsListening(false);
      return;
    }

    const win =
      typeof window !== 'undefined'
        ? (window as unknown as {
            SpeechRecognition?: BrowserSpeechRecognitionCtor;
            webkitSpeechRecognition?: BrowserSpeechRecognitionCtor;
          })
        : undefined;
    const SpeechRec = win?.SpeechRecognition || win?.webkitSpeechRecognition;

    if (!SpeechRec) {
      setStatusNote(
        'Pengenalan suara Web Speech API tidak didukung pada peramban ini. Silakan ketik teks secara manual.'
      );
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'id-ID';
      rec.interimResults = false;
      recognitionRef.current = rec;
      setIsListening(true);

      rec.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript?.trim() || '';
        if (transcript) {
          onTranscriptRef.current(transcript);
          setStatusNote(`Suara diterima: "${transcript}"`);
        }
        recognitionRef.current = null;
        setIsListening(false);
      };

      rec.onerror = () => {
        recognitionRef.current = null;
        setIsListening(false);
        setStatusNote('Mikrofon tidak terjangkau atau izin ditolak. Gunakan input teks manual.');
      };

      rec.onend = () => {
        recognitionRef.current = null;
        setIsListening(false);
      };

      rec.start();
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setStatusNote('Gagal memulai mikrofon. Gunakan input teks sebagai alternatif.');
    }
  }, [isListening]);

  const clearStatus = useCallback(() => setStatusNote(null), []);

  return {
    isListening,
    statusNote,
    toggleListening,
    clearStatus,
  };
}
