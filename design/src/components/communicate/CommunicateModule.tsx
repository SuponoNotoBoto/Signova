import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  Mic,
  MicOff,
  MoveLeft,
  MoveRight,
  Plus,
  QrCode,
  Redo2,
  RotateCcw,
  Send,
  Smartphone,
  Trash2,
  Undo2,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { useSignova } from '../../context/SignovaContext';
import {
  CONTEXT_OPTIONS,
  recognitionGraph,
  VocabularyEntry,
} from '../../data/signovaData';
import {
  buildNaturalIndonesianSuggestion,
  HistoryStack,
  ProcessingQueue,
  SentenceToken,
  SentenceTokenLinkedList,
} from '../../lib/dataStructures';
import { CameraSystemState, CameraWorkspace } from '../shared/CameraWorkspace';
import { VerifiedReferencePlayer } from '../shared/VerifiedReferencePlayer';

type ConfidenceSimulation = 'high' | 'verify' | 'low' | 'unknown';

type TwoWayMode =
  | 'sign-to-text'
  | 'sign-to-speech'
  | 'speech-to-text'
  | 'text-to-sign'
  | 'manual-text';

interface ConversationMessage {
  id: string;
  sender: string;
  roleLabel: string;
  text: string;
  modality: 'Isyarat → Teks' | 'Suara → Teks' | 'Teks Manual';
  timestamp: string;
  isSelf: boolean;
}

const DEMO_CAPTURE_PRESETS: Array<{
  label: string;
  candidates: Array<{ gloss: string; baseScore: number; vocabId?: string }>;
}> = [
  {
    label: 'SAYA',
    candidates: [
      { gloss: 'SAYA', baseScore: 0.86, vocabId: 'voc-saya' },
      { gloss: 'MAAF', baseScore: 0.42, vocabId: 'voc-maaf' },
      { gloss: 'INGIN', baseScore: 0.31, vocabId: 'voc-ingin' },
    ],
  },
  {
    label: 'INGIN',
    candidates: [
      { gloss: 'INGIN', baseScore: 0.82, vocabId: 'voc-ingin' },
      { gloss: 'PERLU', baseScore: 0.58, vocabId: 'voc-perlu' },
      { gloss: 'SAYA', baseScore: 0.29, vocabId: 'voc-saya' },
    ],
  },
  {
    label: 'BELAJAR',
    candidates: [
      { gloss: 'BELAJAR', baseScore: 0.81, vocabId: 'voc-belajar' },
      { gloss: 'ULANG', baseScore: 0.47, vocabId: 'voc-ulang' },
      { gloss: 'SELAMAT PAGI', baseScore: 0.28, vocabId: 'voc-selamat-pagi' },
    ],
  },
  {
    label: 'TERIMA KASIH',
    candidates: [
      { gloss: 'TERIMA KASIH', baseScore: 0.88, vocabId: 'voc-terima-kasih' },
      { gloss: 'HALO', baseScore: 0.39, vocabId: 'voc-halo' },
      { gloss: 'MAAF', baseScore: 0.32, vocabId: 'voc-maaf' },
    ],
  },
  {
    label: 'BANTUAN',
    candidates: [
      { gloss: 'BANTUAN', baseScore: 0.79, vocabId: 'voc-bantuan' },
      { gloss: 'DOKTER', baseScore: 0.51, vocabId: 'voc-dokter' },
      { gloss: 'PENDAFTARAN', baseScore: 0.48, vocabId: 'voc-pendaftaran' },
    ],
  },
];

export const CommunicateModule: React.FC = () => {
  const {
    communicateTab,
    setCommunicateTab,
    roomInitialMode,
    setRoomInitialMode,
    user,
    vocabulary,
    openVocabDetail,
  } = useSignova();

  // Camera & Context-Aware Recognition State
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraState, setCameraState] = useState<CameraSystemState>('ready');
  const [activeContext, setActiveContext] = useState<string>(user.defaultContext || 'umum');
  const [confidenceSim, setConfidenceSim] = useState<ConfidenceSimulation>('high');
  const [presetIndex, setPresetIndex] = useState(2); // Default illustrating BELAJAR capture after SAYA INGIN

  // Sentence Builder Doubly Linked List + Undo/Redo Stacks
  const [tokens, setTokens] = useState<SentenceToken[]>([
    { id: 'tok-1', gloss: 'SAYA', source: 'recognition', confidence: 0.91 },
    { id: 'tok-2', gloss: 'INGIN', source: 'recognition', confidence: 0.87 },
    { id: 'tok-3', gloss: 'BELAJAR', source: 'recognition', confidence: 0.89 },
  ]);
  const undoStackRef = useRef(new HistoryStack<SentenceToken[]>());
  const redoStackRef = useRef(new HistoryStack<SentenceToken[]>());
  const [, setStackTick] = useState(0);

  const [editingTokenId, setEditingTokenId] = useState<string | null>(null);
  const [editingTokenValue, setEditingTokenValue] = useState('');
  const [insertTokenInput, setInsertTokenInput] = useState('');
  const [manualFallbackInput, setManualFallbackInput] = useState('');
  const [correctionOpen, setCorrectionOpen] = useState(false);

  // Final Message & Explicit User Confirmation
  const aiSuggestion = buildNaturalIndonesianSuggestion(tokens);
  const [finalMessage, setFinalMessage] = useState<string>('Saya ingin belajar.');
  const [isMessageConfirmed, setIsMessageConfirmed] = useState<boolean>(false);
  const [copiedFeedback, setCopiedFeedback] = useState<boolean>(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  useEffect(() => {
    setFinalMessage(aiSuggestion);
    setIsMessageConfirmed(false);
  }, [aiSuggestion]);

  // Commit token list mutation with Undo/Redo Stack + Doubly Linked List
  const mutateTokens = (mutator: (list: SentenceTokenLinkedList) => void) => {
    undoStackRef.current.push(tokens.map((t) => ({ ...t })));
    redoStackRef.current.clear();
    const list = SentenceTokenLinkedList.fromArray(tokens);
    mutator(list);
    setTokens(list.toArray());
    setIsMessageConfirmed(false);
    setStackTick((n) => n + 1);
  };

  const handleUndo = () => {
    const prev = undoStackRef.current.pop();
    if (!prev) return;
    redoStackRef.current.push(tokens.map((t) => ({ ...t })));
    setTokens(prev);
    setIsMessageConfirmed(false);
    setStackTick((n) => n + 1);
  };

  const handleRedo = () => {
    const next = redoStackRef.current.pop();
    if (!next) return;
    undoStackRef.current.push(tokens.map((t) => ({ ...t })));
    setTokens(next);
    setIsMessageConfirmed(false);
    setStackTick((n) => n + 1);
  };

  // Compute ranked candidates using ContextRecognitionGraph
  const lastTokenGloss = tokens.length > 0 ? tokens[tokens.length - 1].gloss : undefined;
  const rawRanked = recognitionGraph.rankCandidates(
    DEMO_CAPTURE_PRESETS[presetIndex].candidates,
    activeContext,
    lastTokenGloss
  );

  const adjustedCandidates = rawRanked.map((c, idx) => {
    let score = c.adjustedScore;
    if (confidenceSim === 'verify') score = Math.max(0.54, Number((score - 0.24).toFixed(2)));
    if (confidenceSim === 'low') score = Math.max(0.28, Number((score - 0.48).toFixed(2)));
    if (confidenceSim === 'unknown') score = idx === 0 ? 0.19 : 0.12;
    return { ...c, adjustedScore: score };
  });

  const topCandidate = adjustedCandidates[0];

  const confirmCandidateToken = (gloss: string, score?: number) => {
    mutateTokens((list) => {
      list.append({
        id: `tok-${Date.now()}`,
        gloss,
        source: 'recognition',
        confidence: score,
      });
    });
    setCorrectionOpen(false);
  };

  const speakText = (textToSpeak: string) => {
    setSpeechNotice(null);
    if (!textToSpeak.trim()) return;
    if (!('speechSynthesis' in window)) {
      setSpeechNotice('Sintesis suara tidak didukung oleh peramban ini. Gunakan tampilan teks layar.');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = 'id-ID';
    utter.rate = user.speechRate || 1.0;
    window.speechSynthesis.speak(utter);
    setSpeechNotice(`Membacakan pesan terkonfirmasi: “${textToSpeak}”`);
  };

  const copyToClipboard = async (textToCopy: string) => {
    if (!textToCopy.trim()) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedFeedback(true);
      window.setTimeout(() => setCopiedFeedback(false), 1800);
    } catch {
      setSpeechNotice('Penyalinan otomatis dibatasi peramban; silakan salin teks secara manual.');
    }
  };

  // ================= TWO-WAY COMMUNICATION STATE =================
  const [twoWayMode, setTwoWayMode] = useState<TwoWayMode>('speech-to-text');
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState(
    'Selamat pagi, ada yang bisa saya bantu di loket pendaftaran?'
  );
  const [speechConfirmed, setSpeechConfirmed] = useState(false);
  const [micStatusNote, setMicStatusNote] = useState<string | null>(null);
  const [referenceQueryText, setReferenceQueryText] = useState('Saya ingin belajar terima kasih');
  const [manualDisplayBoard, setManualDisplayBoard] = useState('');
  const [manualBoardConfirmed, setManualBoardConfirmed] = useState(false);

  const toggleMicrophoneSpeechToText = () => {
    setMicStatusNote(null);
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (isListeningMic) {
      setIsListeningMic(false);
      return;
    }

    if (!SpeechRec) {
      setIsListeningMic(true);
      setMicStatusNote(
        'Web Speech Recognition tidak tersedia di peramban ini; menampilkan contoh transkripsi simulasi yang dapat Anda edit manual.'
      );
      window.setTimeout(() => {
        setIsListeningMic(false);
      }, 1200);
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition: any = new SpeechRec();
      recognition.lang = 'id-ID';
      recognition.interimResults = false;
      setIsListeningMic(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const resultText = event.results?.[0]?.[0]?.transcript;
        if (resultText) {
          setSpeechTranscript(resultText);
          setSpeechConfirmed(false);
        }
        setIsListeningMic(false);
      };
      recognition.onerror = () => {
        setIsListeningMic(false);
        setMicStatusNote('Izin mikrofon ditolak atau tidak terdeteksi. Silakan sunting teks secara manual.');
      };
      recognition.onend = () => setIsListeningMic(false);
      recognition.start();
    } catch {
      setIsListeningMic(false);
      setMicStatusNote('Gagal memulai mikrofon peramban. Silakan gunakan input teks manual.');
    }
  };

  // Match Text-to-Sign Reference honestly against verified vocabulary
  const matchedReferenceResults = React.useMemo(() => {
    const normalized = referenceQueryText
      .toUpperCase()
      .replace(/[.,?!]/g, ' ')
      .trim();
    if (!normalized) return { found: [] as VocabularyEntry[], unmatched: [] as string[] };

    const found: VocabularyEntry[] = [];
    let remaining = ` ${normalized} `;

    // Match multi-word glosses first (e.g. TERIMA KASIH, SELAMAT PAGI)
    const sortedVocab = [...vocabulary].sort((a, b) => b.gloss.length - a.gloss.length);
    for (const entry of sortedVocab) {
      if (remaining.includes(` ${entry.gloss} `)) {
        found.push(entry);
        remaining = remaining.split(` ${entry.gloss} `).join(' ');
      }
    }

    const unmatched = remaining
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    return { found, unmatched };
  }, [referenceQueryText, vocabulary]);

  // ================= LIVE CONVERSATION ROOM STATE =================
  const [roomStage, setRoomStage] = useState<
    'hub' | 'create' | 'join' | 'single' | 'dual' | 'ended'
  >(roomInitialMode);
  const [generatedRoomCode] = useState('SGV-482-KLM');
  const [joinCodeInput, setJoinCodeInput] = useState('SGV-482-KLM');
  const [joinErrorState, setJoinErrorState] = useState<
    null | 'invalid' | 'expired' | 'connection'
  >(null);

  // Single-device turn-taking state
  const [singleTurn, setSingleTurn] = useState<'A' | 'B'>('A');
  const [singleDraft, setSingleDraft] = useState('');
  const [singleConfirmed, setSingleConfirmed] = useState(false);

  // Dual-device message queue & timeline
  const messageQueueRef = useRef(new ProcessingQueue<ConversationMessage>());
  const [roomMessages, setRoomMessages] = useState<ConversationMessage[]>([
    {
      id: 'msg-1',
      sender: 'Petugas Layanan (Dina)',
      roleLabel: 'Mitra Percakapan',
      text: 'Selamat pagi, silakan sampaikan keperluan Anda. Kita terhubung di ruang layanan.',
      modality: 'Suara → Teks',
      timestamp: '09:30',
      isSelf: false,
    },
    {
      id: 'msg-2',
      sender: user.name,
      roleLabel: 'Anda',
      text: 'Selamat pagi, saya memerlukan bantuan pendaftaran.',
      modality: 'Isyarat → Teks',
      timestamp: '09:31',
      isSelf: true,
    },
  ]);
  const [roomDraft, setRoomDraft] = useState('');
  const [roomDraftModality, setRoomDraftModality] = useState<
    'Isyarat → Teks' | 'Suara → Teks' | 'Teks Manual'
  >('Isyarat → Teks');
  const [roomDraftConfirmed, setRoomDraftConfirmed] = useState(false);

  // End conversation dialog with explicit non-automatic history saving
  const [endDialogOpen, setEndDialogOpen] = useState(false);
  const [wantSaveHistory, setWantSaveHistory] = useState(false);
  const [partnerConsentConfirmed, setPartnerConsentConfirmed] = useState(false);
  const [historySavedStatus, setHistorySavedStatus] = useState(false);

  useEffect(() => {
    setRoomStage(roomInitialMode);
  }, [roomInitialMode]);

  const sendMessageViaQueue = (
    text: string,
    sender: string,
    roleLabel: string,
    modality: ConversationMessage['modality'],
    isSelf: boolean
  ) => {
    if (!text.trim()) return;
    const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const newMsg: ConversationMessage = {
      id: `msg-${Date.now()}`,
      sender,
      roleLabel,
      text: text.trim(),
      modality,
      timestamp: now,
      isSelf,
    };
    messageQueueRef.current.enqueue(newMsg);
    const processed = messageQueueRef.current.dequeue();
    if (processed) {
      setRoomMessages((prev) => [...prev, processed]);
    }
  };

  const handleSendFromTranslatorToRoom = () => {
    if (!isMessageConfirmed || !finalMessage.trim()) return;
    sendMessageViaQueue(finalMessage, user.name, 'Anda', 'Isyarat → Teks', true);
    setRoomStage('dual');
    setRoomInitialMode('dual');
    setCommunicateTab('room');
  };

  const handleJoinRoomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinCodeInput.trim().toUpperCase();
    if (code === 'INVALID' || code.length < 5) {
      setJoinErrorState('invalid');
      return;
    }
    if (code === 'EXPIRED') {
      setJoinErrorState('expired');
      return;
    }
    if (code === 'OFFLINE') {
      setJoinErrorState('connection');
      return;
    }
    setJoinErrorState(null);
    setRoomStage('dual');
  };

  return (
    <div className="space-y-6">
      {/* Header & Sub-Navigation */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E7E5E0]">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#E5EAAE] text-[#141414] text-xs font-semibold">
            Signova Communicate
          </div>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#141414] mt-1.5">
            Penerjemah & Percakapan Inklusif
          </h1>
          <p className="text-sm text-[#747470]">
            Pengenalan BISINDO terisolasi berbasis konfirmasi pengguna, penyusun kalimat, dan ruang percakapan dua arah.
          </p>
        </div>

        {/* Module Tabs */}
        <div className="inline-flex bg-white border border-[#E7E5E0] rounded-full p-1 self-start">
          {[
            { id: 'translator', label: 'Penerjemah Langsung' },
            { id: 'modes', label: '5 Mode Dua Arah' },
            { id: 'room', label: 'Ruang Percakapan' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCommunicateTab(tab.id as typeof communicateTab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                communicateTab === tab.id
                  ? 'bg-[#141414] text-white'
                  : 'text-[#343432] hover:bg-[#F8F7F4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* =====================================================================
          TAB 1: LIVE TRANSLATOR + AI SMART SENTENCE BUILDER
         ===================================================================== */}
      {communicateTab === 'translator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Camera Panel & Context Selector */}
          <div className="lg:col-span-6 space-y-4">
            {/* Context-Aware Selector */}
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <label htmlFor="context-select" className="text-xs font-semibold text-[#141414]">
                  Konteks Percakapan (Context-Aware Recognition)
                </label>
                <span className="text-[11px] text-[#747470]">
                  Membantu urutan kandidat tanpa memaksakan prediksi
                </span>
              </div>
              <select
                id="context-select"
                value={activeContext}
                onChange={(e) => setActiveContext(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm font-medium text-[#141414]"
              >
                {CONTEXT_OPTIONS.map((ctx) => (
                  <option key={ctx.id} value={ctx.id}>
                    {ctx.label} — {ctx.description}
                  </option>
                ))}
              </select>
            </div>

            {/* Shared Camera Workspace */}
            <CameraWorkspace
              moduleAccent="lime"
              captureLabel="Mulai Pengenalan"
              stopCaptureLabel="Hentikan Pengenalan"
              isCapturing={isCapturing}
              onToggleCapture={setIsCapturing}
              systemState={cameraState}
              onSystemStateChange={setCameraState}
            />

            {/* Prototype Isolated Sign Capture Simulator */}
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-[#141414]">
                    Simulasi Tangkapan Isyarat Terisolasi (Prototipe)
                  </div>
                  <p className="text-[11px] text-[#747470]">
                    Pilih contoh tangkapan isyarat & kondisi kepercayaan untuk menguji alur verifikasi tanpa model terlatih aktif.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {DEMO_CAPTURE_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setPresetIndex(idx);
                      setCameraState('ready');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition ${
                      presetIndex === idx
                        ? 'bg-[#E5EAAE] text-[#141414] font-semibold border border-[#141414]/20'
                        : 'bg-[#F8F7F4] text-[#343432] border border-[#E7E5E0] hover:bg-[#EFECE6]'
                    }`}
                  >
                    Capture: {preset.label}
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-[#E7E5E0] flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-[#747470]">Kondisi Kandidat:</span>
                {(
                  [
                    ['high', 'Kepercayaan Tinggi'],
                    ['verify', 'Perlu Verifikasi'],
                    ['low', 'Kepercayaan Rendah'],
                    ['unknown', 'Isyarat Tidak Dikenali'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setConfidenceSim(id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                      confidenceSim === id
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

          {/* RIGHT COLUMN: Recognition Panel + AI Smart Sentence Builder */}
          <div className="lg:col-span-6 space-y-5">
            {/* 1. Recognition Candidate Panel */}
            <section
              aria-label="Panel Hasil Pengenalan"
              className="bg-white border border-[#E7E5E0] rounded-2xl p-5"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-sm font-semibold text-[#141414]">
                  Hasil Pengenalan Tangkapan Saat Ini
                </h2>
                <span className="text-[11px] font-mono text-[#747470]">
                  Simulasi Kandidat GRU
                </span>
              </div>

              {/* Handle Non-Ready Hardware / Model States Honestly */}
              {cameraState !== 'ready' ? (
                <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs text-[#343432] space-y-2">
                  <div className="font-semibold text-[#A16207] flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    {cameraState === 'no_hand' && 'Tidak ada tangan terdeteksi di dalam ruang panduan.'}
                    {cameraState === 'model_loading' && 'Model pengenalan sedang dimuat, mohon tunggu sejenak.'}
                    {cameraState === 'model_unavailable' && 'Model pengenalan saat ini tidak tersedia.'}
                    {cameraState === 'camera_unavailable' && 'Perangkat kamera tidak tersedia.'}
                    {cameraState === 'permission_denied' && 'Akses kamera belum diizinkan.'}
                  </div>
                  <p className="text-[#747470]">
                    Anda tetap dapat menambahkan kosakata atau mengetik pesan menggunakan <strong>Input Teks Manual</strong> di bawah tanpa hambatan.
                  </p>
                </div>
              ) : confidenceSim === 'unknown' ? (
                <div className="p-4 rounded-xl bg-[#B91C1C]/5 border border-[#B91C1C]/25 space-y-2">
                  <div className="text-xs font-semibold text-[#B91C1C]">
                    Isyarat Belum Dikenali oleh Model Aktif
                  </div>
                  <p className="text-xs text-[#343432] leading-relaxed">
                    Gerakan ini mungkin berada di luar cakupan kosakata terlatih saat ini atau merupakan variasi wilayah yang belum terdaftar. Silakan ulangi peragaan atau gunakan input teks manual.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Primary Candidate Box */}
                  <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-2xl font-bold tracking-tight text-[#141414]">
                          {topCandidate.gloss}
                        </span>
                        {confidenceSim === 'high' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#16805B]/15 text-[#16805B]">
                            Kepercayaan Tinggi ({Math.round(topCandidate.adjustedScore * 100)}%)
                          </span>
                        )}
                        {confidenceSim === 'verify' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#A16207]/15 text-[#A16207]">
                            Perlu Verifikasi ({Math.round(topCandidate.adjustedScore * 100)}%)
                          </span>
                        )}
                        {confidenceSim === 'low' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#B91C1C]/15 text-[#B91C1C]">
                            Kepercayaan Rendah ({Math.round(topCandidate.adjustedScore * 100)}%)
                          </span>
                        )}
                      </div>
                      {topCandidate.contextAssisted && (
                        <p className="text-[11px] text-[#747470] mt-1">
                          Diurutkan dengan bantuan konteks aktif ({CONTEXT_OPTIONS.find((c) => c.id === activeContext)?.label}).
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => confirmCandidateToken(topCandidate.gloss, topCandidate.adjustedScore)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-semibold hover:bg-[#2A2A28] transition"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Konfirmasi
                      </button>
                      <button
                        type="button"
                        onClick={() => setCorrectionOpen((v) => !v)}
                        className="px-3 py-2 rounded-full border border-[#E7E5E0] bg-white text-xs font-medium text-[#343432] hover:bg-[#F8F7F4]"
                      >
                        Koreksi
                      </button>
                      <button
                        type="button"
                        onClick={() => setPresetIndex((i) => (i + 1) % DEMO_CAPTURE_PRESETS.length)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-[#E7E5E0] bg-white text-xs font-medium text-[#343432] hover:bg-[#F8F7F4]"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Ulangi
                      </button>
                    </div>
                  </div>

                  {/* Alternative Candidates */}
                  <div>
                    <div className="text-[11px] font-medium text-[#747470] mb-1.5">
                      Kandidat Alternatif (Klik untuk memilih):
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {adjustedCandidates.slice(1).map((alt) => (
                        <button
                          key={alt.gloss}
                          type="button"
                          onClick={() => confirmCandidateToken(alt.gloss, alt.adjustedScore)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-[#E7E5E0] hover:border-[#141414] text-xs font-medium text-[#343432] inline-flex items-center gap-2 transition"
                        >
                          <span>{alt.gloss}</span>
                          <span className="font-mono text-[11px] text-[#747470]">
                            {Math.round(alt.adjustedScore * 100)}%
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Inline Correction Input */}
                  {correctionOpen && (
                    <div className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex items-center gap-2">
                      <input
                        type="text"
                        value={manualFallbackInput}
                        onChange={(e) => setManualFallbackInput(e.target.value)}
                        placeholder="Ketik koreksi kata (contoh: DOKTER)..."
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-[#E7E5E0] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!manualFallbackInput.trim()) return;
                          mutateTokens((list) =>
                            list.append({
                              id: `tok-${Date.now()}`,
                              gloss: manualFallbackInput.trim().toUpperCase(),
                              source: 'manual',
                            })
                          );
                          setManualFallbackInput('');
                          setCorrectionOpen(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#141414] text-white text-xs font-medium"
                      >
                        Tambahkan
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Always-Accessible Manual Text Fallback */}
              <div className="mt-4 pt-3.5 border-t border-[#E7E5E0] flex items-center gap-2">
                <input
                  type="text"
                  value={insertTokenInput}
                  onChange={(e) => setInsertTokenInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && insertTokenInput.trim()) {
                      e.preventDefault();
                      mutateTokens((list) =>
                        list.append({
                          id: `tok-${Date.now()}`,
                          gloss: insertTokenInput.trim().toUpperCase(),
                          source: 'manual',
                        })
                      );
                      setInsertTokenInput('');
                    }
                  }}
                  placeholder="Fallback teks manual: sisipkan token kata kapan saja..."
                  className="flex-1 px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs text-[#141414]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!insertTokenInput.trim()) return;
                    mutateTokens((list) =>
                      list.append({
                        id: `tok-${Date.now()}`,
                        gloss: insertTokenInput.trim().toUpperCase(),
                        source: 'manual',
                      })
                    );
                    setInsertTokenInput('');
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#141414] text-white text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Sisipkan
                </button>
              </div>
            </section>

            {/* 2. AI SMART SENTENCE BUILDER */}
            <section
              aria-label="AI Smart Sentence Builder"
              className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[#141414]">
                    AI Smart Sentence Builder
                  </h2>
                  <p className="text-[11px] text-[#747470]">
                    Token pengenalan dibedakan dari kalimat saran AI dan wajib dikonfirmasi pengguna.
                  </p>
                </div>

                {/* Undo / Redo / Clear Controls */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={undoStackRef.current.size === 0}
                    className="p-1.5 rounded-lg border border-[#E7E5E0] text-[#343432] hover:bg-[#F8F7F4] disabled:opacity-35"
                    title="Urungkan (Undo)"
                    aria-label="Urungkan perubahan token"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleRedo}
                    disabled={redoStackRef.current.size === 0}
                    className="p-1.5 rounded-lg border border-[#E7E5E0] text-[#343432] hover:bg-[#F8F7F4] disabled:opacity-35"
                    title="Ulangi (Redo)"
                    aria-label="Ulangi perubahan token"
                  >
                    <Redo2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={tokens.length === 0}
                    onClick={() => {
                      if (tokens.length === 0) return;
                      undoStackRef.current.push(tokens.map((t) => ({ ...t })));
                      redoStackRef.current.clear();
                      setTokens([]);
                      setIsMessageConfirmed(false);
                      setStackTick((n) => n + 1);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E7E5E0] text-xs text-[#B91C1C] hover:bg-[#B91C1C]/5 disabled:opacity-35"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Bersihkan
                  </button>
                </div>
              </div>

              {/* Token Strip (Doubly Linked List Operations: Edit, Move Left/Right, Delete) */}
              <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                <div className="text-[11px] font-mono text-[#747470] mb-2">
                  TOKEN URUTAN KALIMAT ({tokens.length} TOKEN)
                </div>
                {tokens.length === 0 ? (
                  <p className="text-xs text-[#747470] py-2">
                    Belum ada token. Konfirmasi hasil tangkapan isyarat atau sisipkan kata manual di atas.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {tokens.map((tok, idx) => (
                      <div
                        key={tok.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-[#E7E5E0] shadow-2xs"
                      >
                        {editingTokenId === tok.id ? (
                          <input
                            type="text"
                            value={editingTokenValue}
                            onChange={(e) => setEditingTokenValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && editingTokenValue.trim()) {
                                mutateTokens((list) => list.updateGloss(tok.id, editingTokenValue));
                                setEditingTokenId(null);
                              }
                            }}
                            className="w-24 px-1.5 py-0.5 text-xs font-mono border border-[#141414] rounded"
                            autoFocus
                          />
                        ) : (
                          <span className="font-mono text-xs font-semibold text-[#141414]">
                            {tok.gloss}
                          </span>
                        )}

                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded ${
                            tok.source === 'recognition'
                              ? 'bg-[#E5EAAE] text-[#141414]'
                              : 'bg-[#F8F7F4] text-[#747470] border border-[#E7E5E0]'
                          }`}
                        >
                          {tok.source === 'recognition' ? 'Isyarat' : 'Manual'}
                        </span>

                        {/* Reorder / Edit / Remove */}
                        <div className="flex items-center gap-0.5 ml-1 border-l border-[#E7E5E0] pl-1">
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => mutateTokens((list) => list.move(tok.id, 'left'))}
                              className="p-0.5 text-[#747470] hover:text-[#141414]"
                              aria-label={`Geser ${tok.gloss} ke kiri`}
                            >
                              <MoveLeft className="w-3 h-3" />
                            </button>
                          )}
                          {idx < tokens.length - 1 && (
                            <button
                              type="button"
                              onClick={() => mutateTokens((list) => list.move(tok.id, 'right'))}
                              className="p-0.5 text-[#747470] hover:text-[#141414]"
                              aria-label={`Geser ${tok.gloss} ke kanan`}
                            >
                              <MoveRight className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (editingTokenId === tok.id && editingTokenValue.trim()) {
                                mutateTokens((list) => list.updateGloss(tok.id, editingTokenValue));
                                setEditingTokenId(null);
                              } else {
                                setEditingTokenId(tok.id);
                                setEditingTokenValue(tok.gloss);
                              }
                            }}
                            className="p-0.5 text-[#747470] hover:text-[#141414]"
                            aria-label={`Ubah token ${tok.gloss}`}
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => mutateTokens((list) => list.removeById(tok.id))}
                            className="p-0.5 text-[#747470] hover:text-[#B91C1C]"
                            aria-label={`Hapus token ${tok.gloss}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Suggested Sentence vs Editable Final Message */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#747470]">
                    Saran susunan kalimat AI:{' '}
                    <strong className="text-[#141414] font-medium">
                      {aiSuggestion || '—'}
                    </strong>
                  </span>
                  {finalMessage !== aiSuggestion && aiSuggestion && (
                    <button
                      type="button"
                      onClick={() => {
                        setFinalMessage(aiSuggestion);
                        setIsMessageConfirmed(false);
                      }}
                      className="text-xs underline text-[#343432]"
                    >
                      Gunakan saran AI
                    </button>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="final-message-editor"
                    className="block text-xs font-semibold text-[#343432] mb-1"
                  >
                    Pesan Akhir (Dapat Diedit Sebelum Dikonfirmasi)
                  </label>
                  <textarea
                    id="final-message-editor"
                    rows={2}
                    value={finalMessage}
                    onChange={(e) => {
                      setFinalMessage(e.target.value);
                      setIsMessageConfirmed(false);
                    }}
                    placeholder="Kalimat akhir Anda akan muncul di sini..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E5E0] text-base font-medium text-[#141414]"
                  />
                </div>

                {/* Mandatory Confirmation + Output Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={!finalMessage.trim()}
                    onClick={() => setIsMessageConfirmed((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold transition disabled:opacity-40 ${
                      isMessageConfirmed
                        ? 'bg-[#16805B] text-white'
                        : 'bg-[#141414] text-white hover:bg-[#2A2A28]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isMessageConfirmed ? 'Terkonfirmasi (Siap Dikirim/Suara)' : 'Konfirmasi Pesan Akhir'}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={!finalMessage.trim()}
                      onClick={() => copyToClipboard(finalMessage)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium text-[#141414] hover:bg-[#F8F7F4] disabled:opacity-40"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedFeedback ? 'Tersalin' : 'Salin'}
                    </button>

                    <button
                      type="button"
                      disabled={!isMessageConfirmed}
                      onClick={() => speakText(finalMessage)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium text-[#141414] hover:bg-[#F8F7F4] disabled:opacity-40"
                      title={!isMessageConfirmed ? 'Konfirmasi pesan terlebih dahulu' : 'Bacakan dengan suara'}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Suarakan
                    </button>

                    <button
                      type="button"
                      disabled={!isMessageConfirmed}
                      onClick={handleSendFromTranslatorToRoom}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E5EAAE] text-[#141414] text-xs font-semibold hover:brightness-95 disabled:opacity-40"
                      title={!isMessageConfirmed ? 'Konfirmasi pesan terlebih dahulu' : 'Kirim ke ruang percakapan'}
                    >
                      <Send className="w-3.5 h-3.5" />
                      Kirim
                    </button>
                  </div>
                </div>

                {speechNotice && (
                  <div className="text-xs text-[#16805B] bg-[#16805B]/10 border border-[#16805B]/25 rounded-lg px-3 py-2">
                    {speechNotice}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: FIVE TWO-WAY COMMUNICATION MODES
         ===================================================================== */}
      {communicateTab === 'modes' && (
        <div className="space-y-6">
          {/* Five Mode Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {(
              [
                ['sign-to-text', 'Isyarat ke Teks'],
                ['sign-to-speech', 'Isyarat ke Suara'],
                ['speech-to-text', 'Suara ke Teks'],
                ['text-to-sign', 'Teks ke Referensi Isyarat'],
                ['manual-text', 'Input Teks'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTwoWayMode(id)}
                className={`p-3 rounded-xl border text-left text-xs font-semibold transition ${
                  twoWayMode === id
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white text-[#343432] border-[#E7E5E0] hover:bg-[#F8F7F4]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {(twoWayMode === 'sign-to-text' || twoWayMode === 'sign-to-speech') && (
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E5EAAE] text-xs font-semibold">
                  {twoWayMode === 'sign-to-text' ? 'Mode Isyarat ke Teks' : 'Mode Isyarat ke Suara'}
                </span>
                <h2 className="text-lg font-semibold mt-2">
                  Gunakan ruang kerja Penerjemah Langsung & Smart Sentence Builder
                </h2>
                <p className="text-sm text-[#747470] mt-1 max-w-xl">
                  {twoWayMode === 'sign-to-text'
                    ? 'Peragakan isyarat terisolasi, periksa token pengenalan, lalu tampilkan atau salin kalimat akhir terkonfirmasi.'
                    : 'Setelah rangkaian token isyarat dikonfirmasi pada Sentence Builder, klik tombol "Suarakan" untuk membacakan pesan melalui sintesis suara peramban.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCommunicateTab('translator')}
                className="px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold shrink-0"
              >
                Buka Kamera & Sentence Builder →
              </button>
            </div>
          )}

          {twoWayMode === 'speech-to-text' && (
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#141414]">
                    Suara ke Teks (Speech-to-Text)
                  </h2>
                  <p className="text-xs text-[#747470]">
                    Menangkap ucapan lawan bicara menggunakan mikrofon peramban menjadi teks yang dapat disunting dan dikonfirmasi.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={toggleMicrophoneSpeechToText}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition ${
                    isListeningMic
                      ? 'bg-[#B91C1C] text-white'
                      : 'bg-[#141414] text-white hover:bg-[#2A2A28]'
                  }`}
                >
                  {isListeningMic ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  {isListeningMic ? 'Hentikan Mikrofon' : 'Mulai Rekam Ucapan'}
                </button>
              </div>

              {micStatusNote && (
                <div className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs text-[#343432]">
                  {micStatusNote}
                </div>
              )}

              <div>
                <label htmlFor="stt-editor" className="block text-xs font-semibold text-[#343432] mb-1.5">
                  Hasil Transkripsi (Dapat Disunting Sebelum Ditampilkan)
                </label>
                <textarea
                  id="stt-editor"
                  rows={3}
                  value={speechTranscript}
                  onChange={(e) => {
                    setSpeechTranscript(e.target.value);
                    setSpeechConfirmed(false);
                  }}
                  className="w-full p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-lg font-medium text-[#141414]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSpeechConfirmed(true)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold ${
                    speechConfirmed ? 'bg-[#16805B] text-white' : 'bg-[#141414] text-white'
                  }`}
                >
                  {speechConfirmed ? 'Transkripsi Dikonfirmasi' : 'Konfirmasi Teks Ucapan'}
                </button>
                <button
                  type="button"
                  onClick={() => copyToClipboard(speechTranscript)}
                  className="px-4 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium"
                >
                  Salin Transkripsi
                </button>
              </div>
            </div>
          )}

          {twoWayMode === 'text-to-sign' && (
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-[#141414]">
                  Teks ke Referensi Isyarat Terverifikasi
                </h2>
                <p className="text-xs text-[#747470] mt-1">
                  Mencocokkan kata kunci pada kalimat Anda dengan entri referensi video BISINDO yang telah terverifikasi. Sistem ini <strong>tidak mengklaim penerjemahan tata bahasa kalimat penuh otomatis</strong> ke BISINDO.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={referenceQueryText}
                  onChange={(e) => setReferenceQueryText(e.target.value)}
                  placeholder="Ketik kata atau kalimat (contoh: Selamat pagi saya perlu bantuan dokter)..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
                />
              </div>

              {matchedReferenceResults.unmatched.length > 0 && (
                <div className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs text-[#747470]">
                  Kata belum memiliki referensi video terverifikasi di kamus prototipe:{' '}
                  <span className="font-mono text-[#141414]">
                    {matchedReferenceResults.unmatched.join(', ')}
                  </span>
                </div>
              )}

              {matchedReferenceResults.found.length === 0 ? (
                <p className="text-sm text-[#747470] py-4">
                  Tidak ditemukan kosakata referensi yang cocok. Coba kata seperti: <em>halo, selamat pagi, saya, ingin, belajar, perlu, bantuan, dokter, pendaftaran, terima kasih</em>.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matchedReferenceResults.found.map((entry) => (
                    <div key={entry.id} className="space-y-2">
                      <VerifiedReferencePlayer entry={entry} compact />
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => openVocabDetail(entry.id)}
                          className="text-xs font-semibold underline text-[#141414]"
                        >
                          Lihat Detail & Variasi di Lens →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {twoWayMode === 'manual-text' && (
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#141414]">
                Papan Komunikasi Teks Manual
              </h2>
              <p className="text-xs text-[#747470]">
                Alternatif cepat tanpa kamera maupun mikrofon untuk menampilkan pesan berukuran besar dengan kontras tinggi.
              </p>
              <textarea
                rows={3}
                value={manualDisplayBoard}
                onChange={(e) => {
                  setManualDisplayBoard(e.target.value);
                  setManualBoardConfirmed(false);
                }}
                placeholder="Ketik pesan yang ingin Anda tunjukkan atau suarakan..."
                className="w-full p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xl font-semibold text-[#141414]"
              />
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={!manualDisplayBoard.trim()}
                  onClick={() => setManualBoardConfirmed(true)}
                  className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-semibold disabled:opacity-40"
                >
                  {manualBoardConfirmed ? 'Siap Ditampilkan / Disuarakan' : 'Konfirmasi Teks'}
                </button>
                <button
                  type="button"
                  disabled={!manualBoardConfirmed}
                  onClick={() => speakText(manualDisplayBoard)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium disabled:opacity-40"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Bacakan Suara
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          TAB 3: LIVE CONVERSATION ROOM (HUB, CREATE, JOIN, SINGLE, DUAL, END)
         ===================================================================== */}
      {communicateTab === 'room' && (
        <div className="space-y-6">
          {/* Prototype Transparency Banner */}
          <div className="px-4 py-2.5 rounded-xl bg-white border border-[#E7E5E0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#747470]">
            <span>
              <strong>Mode Prototipe Ruang Percakapan:</strong> Sinkronisasi lintas perangkat disimulasikan secara lokal di peramban; riwayat percakapan tidak disimpan permanen secara otomatis.
            </span>
            {roomStage !== 'hub' && (
              <button
                type="button"
                onClick={() => setRoomStage('hub')}
                className="inline-flex items-center gap-1 font-semibold text-[#141414]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kembali ke Hub Ruang
              </button>
            )}
          </div>

          {/* 1. CONVERSATION HUB */}
          {roomStage === 'hub' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRoomStage('create')}
                className="p-6 rounded-2xl bg-white border border-[#E7E5E0] hover:border-[#141414] text-left transition"
              >
                <span className="w-9 h-9 rounded-xl bg-[#E5EAAE] text-[#141414] inline-flex items-center justify-center mb-4">
                  <QrCode className="w-4 h-4" />
                </span>
                <h2 className="text-lg font-semibold text-[#141414]">Buat Ruang</h2>
                <p className="text-xs text-[#747470] mt-1 leading-relaxed">
                  Buat kode ruang unik dan undangan QR agar lawan bicara dapat bergabung dari perangkat mereka.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRoomStage('join')}
                className="p-6 rounded-2xl bg-white border border-[#E7E5E0] hover:border-[#141414] text-left transition"
              >
                <span className="w-9 h-9 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-[#141414] inline-flex items-center justify-center mb-4">
                  <ArrowRight className="w-4 h-4" />
                </span>
                <h2 className="text-lg font-semibold text-[#141414]">Gabung Ruang</h2>
                <p className="text-xs text-[#747470] mt-1 leading-relaxed">
                  Masukkan kode ruang aktif untuk masuk ke sesi komunikasi dua arah yang telah dibuat.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRoomStage('single')}
                className="p-6 rounded-2xl bg-white border border-[#E7E5E0] hover:border-[#141414] text-left transition"
              >
                <span className="w-9 h-9 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-[#141414] inline-flex items-center justify-center mb-4">
                  <Smartphone className="w-4 h-4" />
                </span>
                <h2 className="text-lg font-semibold text-[#141414]">Satu Perangkat</h2>
                <p className="text-xs text-[#747470] mt-1 leading-relaxed">
                  Antarmuka bergantian (turn-taking) pada satu layar yang sama untuk percakapan tatap muka cepat.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRoomStage('dual')}
                className="p-6 rounded-2xl bg-white border border-[#E7E5E0] hover:border-[#141414] text-left transition"
              >
                <span className="w-9 h-9 rounded-xl bg-[#E5EAAE]/60 text-[#141414] inline-flex items-center justify-center mb-4">
                  <Users className="w-4 h-4" />
                </span>
                <h2 className="text-lg font-semibold text-[#141414]">Dua Perangkat (Aktif)</h2>
                <p className="text-xs text-[#747470] mt-1 leading-relaxed">
                  Buka linimasa percakapan dua perangkat lengkap dengan input kamera, suara, teks, dan Sentence Builder.
                </p>
              </button>
            </div>
          )}

          {/* 2. CREATE ROOM */}
          {roomStage === 'create' && (
            <div className="max-w-xl mx-auto bg-white border border-[#E7E5E0] rounded-2xl p-6 sm:p-8 text-center space-y-5">
              <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
                Menunggu Peserta Bergabung...
              </span>
              <div className="text-3xl font-mono font-semibold tracking-wider text-[#141414]">
                {generatedRoomCode}
              </div>

              {/* Clean Geometric QR Representation */}
              <div className="w-40 h-40 mx-auto p-3 rounded-2xl bg-[#F8F7F4] border border-[#E7E5E0] flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full text-[#141414]" fill="currentColor">
                  <rect x="8" y="8" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="16" y="16" width="10" height="10" />
                  <rect x="66" y="8" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="74" y="16" width="10" height="10" />
                  <rect x="8" y="66" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="16" y="74" width="10" height="10" />
                  <rect x="44" y="14" width="8" height="8" />
                  <rect x="44" y="30" width="8" height="16" />
                  <rect x="14" y="44" width="18" height="8" />
                  <rect x="44" y="54" width="16" height="8" />
                  <rect x="68" y="46" width="18" height="8" />
                  <rect x="64" y="66" width="10" height="10" />
                  <rect x="80" y="76" width="12" height="12" />
                  <rect x="44" y="74" width="10" height="16" />
                </svg>
              </div>

              <p className="text-xs text-[#747470] max-w-sm mx-auto">
                Bagikan kode ruang atau pindai kode QR pada perangkat lawan bicara untuk memulai sesi dua perangkat.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => copyToClipboard(`Undangan Ruang Signova: ${generatedRoomCode}`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E7E5E0] text-xs font-medium"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedFeedback ? 'Undangan Tersalin' : 'Salin Undangan'}
                </button>
                <button
                  type="button"
                  onClick={() => setRoomStage('dual')}
                  className="px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold"
                >
                  Simulasikan Peserta Bergabung →
                </button>
                <button
                  type="button"
                  onClick={() => setRoomStage('hub')}
                  className="px-4 py-2.5 rounded-full text-xs text-[#747470] hover:text-[#141414]"
                >
                  Batalkan
                </button>
              </div>
            </div>
          )}

          {/* 3. JOIN ROOM */}
          {roomStage === 'join' && (
            <form
              onSubmit={handleJoinRoomSubmit}
              className="max-w-md mx-auto bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4"
            >
              <h2 className="text-lg font-semibold text-[#141414]">Gabung Ruang Percakapan</h2>
              <p className="text-xs text-[#747470]">
                Masukkan kode ruang (ketik <code className="font-mono">INVALID</code>, <code className="font-mono">EXPIRED</code>, atau <code className="font-mono">OFFLINE</code> untuk menguji penanganan galat).
              </p>

              <div>
                <label htmlFor="room-code-input" className="block text-xs font-semibold mb-1">
                  Kode Ruang
                </label>
                <input
                  id="room-code-input"
                  type="text"
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] font-mono text-base uppercase"
                />
              </div>

              {joinErrorState && (
                <div className="p-3 rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/30 text-xs text-[#B91C1C]">
                  {joinErrorState === 'invalid' && 'Kode ruang tidak valid. Periksa kembali kode 9 karakter dari rekan bicara Anda.'}
                  {joinErrorState === 'expired' && 'Sesi ruang ini telah kedaluwarsa. Minta rekan bicara membuat ruang baru.'}
                  {joinErrorState === 'connection' && 'Gagal terhubung ke server sesi. Periksa koneksi jaringan Anda atau gunakan mode Satu Perangkat.'}
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold"
                >
                  Gabung Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => setRoomStage('hub')}
                  className="px-4 py-2.5 rounded-full border border-[#E7E5E0] text-xs"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          {/* 4. SINGLE-DEVICE TURN-TAKING CONVERSATION */}
          {roomStage === 'single' && (
            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E7E5E0]">
                <div>
                  <h2 className="text-lg font-semibold text-[#141414]">
                    Percakapan Satu Perangkat (Bergantian)
                  </h2>
                  <p className="text-xs text-[#747470]">
                    Dirancang untuk dua orang yang berbagi satu layar secara tatap muka.
                  </p>
                </div>
                <div className="inline-flex rounded-full bg-[#F8F7F4] border border-[#E7E5E0] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSingleTurn('A');
                      setSingleConfirmed(false);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                      singleTurn === 'A' ? 'bg-[#E5EAAE] text-[#141414]' : 'text-[#747470]'
                    }`}
                  >
                    Giliran Penutur A (Isyarat/Teks)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSingleTurn('B');
                      setSingleConfirmed(false);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                      singleTurn === 'B' ? 'bg-[#141414] text-white' : 'text-[#747470]'
                    }`}
                  >
                    Giliran Penutur B (Suara/Teks)
                  </button>
                </div>
              </div>

              {/* Large High-Readability Output */}
              <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                {roomMessages.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#747470]">
                        {m.sender} • <span className="font-mono">{m.modality}</span>
                      </div>
                      <div className="text-lg sm:text-xl font-semibold text-[#141414] mt-1">
                        {m.text}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(m.text)}
                      className="p-2 rounded-full border border-[#E7E5E0] bg-white text-[#141414]"
                      aria-label={`Suarakan pesan ${m.text}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Turn Input */}
              <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E7E5E0] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold">
                    Input Aktif: {singleTurn === 'A' ? 'Penutur A' : 'Penutur B'}
                  </span>
                  <div className="flex gap-2">
                    {['Terima kasih atas bantuannya.', 'Mohon tunggu sebentar, sedang saya proses.'].map(
                      (quick) => (
                        <button
                          key={quick}
                          type="button"
                          onClick={() => {
                            setSingleDraft(quick);
                            setSingleConfirmed(false);
                          }}
                          className="text-[11px] px-2.5 py-1 rounded-md bg-white border border-[#E7E5E0]"
                        >
                          + Contoh Cepat
                        </button>
                      )
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  value={singleDraft}
                  onChange={(e) => {
                    setSingleDraft(e.target.value);
                    setSingleConfirmed(false);
                  }}
                  placeholder="Ketik atau masukkan hasil isyarat/suara..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E5E0] text-sm"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!singleDraft.trim()}
                    onClick={() => setSingleConfirmed(true)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold disabled:opacity-40 ${
                      singleConfirmed ? 'bg-[#16805B] text-white' : 'bg-[#141414] text-white'
                    }`}
                  >
                    {singleConfirmed ? 'Terkonfirmasi' : '1. Konfirmasi Pesan'}
                  </button>
                  <button
                    type="button"
                    disabled={!singleConfirmed}
                    onClick={() => {
                      sendMessageViaQueue(
                        singleDraft,
                        singleTurn === 'A' ? 'Penutur A' : 'Penutur B',
                        singleTurn,
                        singleTurn === 'A' ? 'Isyarat → Teks' : 'Suara → Teks',
                        singleTurn === 'A'
                      );
                      setSingleDraft('');
                      setSingleConfirmed(false);
                      setSingleTurn((t) => (t === 'A' ? 'B' : 'A'));
                    }}
                    className="px-4 py-2 rounded-full bg-[#E5EAAE] text-[#141414] text-xs font-semibold disabled:opacity-40"
                  >
                    2. Tampilkan & Ganti Giliran
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. DUAL-DEVICE CONVERSATION TIMELINE */}
          {roomStage === 'dual' && (
            <div className="bg-white border border-[#E7E5E0] rounded-2xl overflow-hidden">
              {/* Room Header */}
              <div className="px-5 py-4 bg-[#FAFAF8] border-b border-[#E7E5E0] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#16805B]" />
                  <div>
                    <div className="text-sm font-semibold text-[#141414]">
                      Ruang {generatedRoomCode} • Terhubung dengan Dina (Petugas Layanan)
                    </div>
                    <div className="text-xs text-[#747470]">
                      Konteks: {CONTEXT_OPTIONS.find((c) => c.id === activeContext)?.label} • Sesi Sementara
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setEndDialogOpen(true)}
                  className="px-3.5 py-1.5 rounded-full border border-[#B91C1C]/40 text-xs font-semibold text-[#B91C1C] hover:bg-[#B91C1C]/5"
                >
                  Akhiri Percakapan
                </button>
              </div>

              {/* Clean Neutral Messaging Timeline */}
              <div className="p-5 space-y-3 max-h-[340px] overflow-y-auto bg-[#F8F7F4]/50">
                {roomMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-4 rounded-xl border ${
                      msg.isSelf
                        ? 'bg-white border-[#141414]/20 ml-0 sm:ml-12'
                        : 'bg-[#F8F7F4] border-[#E7E5E0] mr-0 sm:mr-12'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#747470]">
                      <span className="font-semibold text-[#343432]">
                        {msg.sender} ({msg.modality})
                      </span>
                      <span className="font-mono">{msg.timestamp}</span>
                    </div>
                    <p className="text-sm sm:text-base text-[#141414] font-medium mt-1.5">
                      {msg.text}
                    </p>
                    <div className="mt-2 flex items-center gap-3 text-[11px] text-[#747470]">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(msg.text)}
                        className="hover:text-[#141414]"
                      >
                        Salin
                      </button>
                      <button
                        type="button"
                        onClick={() => speakText(msg.text)}
                        className="hover:text-[#141414]"
                      >
                        Suarakan
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Composer with Modality Switch & Mandatory Confirmation */}
              <div className="p-4 bg-white border-t border-[#E7E5E0] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {(['Isyarat → Teks', 'Suara → Teks', 'Teks Manual'] as const).map((mod) => (
                      <button
                        key={mod}
                        type="button"
                        onClick={() => setRoomDraftModality(mod)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                          roomDraftModality === mod
                            ? 'bg-[#141414] text-white'
                            : 'bg-[#F8F7F4] text-[#343432]'
                        }`}
                      >
                        {mod}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCommunicateTab('translator')}
                    className="text-xs font-semibold underline text-[#141414]"
                  >
                    Susun dengan Kamera & Sentence Builder →
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={roomDraft}
                    onChange={(e) => {
                      setRoomDraft(e.target.value);
                      setRoomDraftConfirmed(false);
                    }}
                    placeholder="Tulis atau periksa pesan sebelum dikonfirmasi..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-sm"
                  />
                  <button
                    type="button"
                    disabled={!roomDraft.trim()}
                    onClick={() => setRoomDraftConfirmed(true)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-40 ${
                      roomDraftConfirmed
                        ? 'bg-[#16805B] text-white'
                        : 'bg-[#141414] text-white'
                    }`}
                  >
                    {roomDraftConfirmed ? 'Terkonfirmasi' : 'Konfirmasi'}
                  </button>
                  <button
                    type="button"
                    disabled={!roomDraftConfirmed}
                    onClick={() => {
                      sendMessageViaQueue(roomDraft, user.name, 'Anda', roomDraftModality, true);
                      setRoomDraft('');
                      setRoomDraftConfirmed(false);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E5EAAE] text-[#141414] text-xs font-semibold disabled:opacity-40"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Kirim
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 6. SESSION ENDED STATE */}
          {roomStage === 'ended' && (
            <div className="max-w-lg mx-auto bg-white border border-[#E7E5E0] rounded-2xl p-7 text-center space-y-4">
              <CheckCircle2 className="w-8 h-8 text-[#16805B] mx-auto" />
              <h2 className="text-xl font-semibold text-[#141414]">Sesi Percakapan Berakhir</h2>
              <p className="text-xs text-[#747470] leading-relaxed">
                {historySavedStatus
                  ? 'Salinan transkrip sesi telah disimpan berdasarkan persetujuan kedua peserta.'
                  : 'Sesuai prinsip privasi Signova, riwayat percakapan sementara telah dihapus dan tidak disimpan permanen.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setHistorySavedStatus(false);
                  setWantSaveHistory(false);
                  setPartnerConsentConfirmed(false);
                  setRoomStage('hub');
                }}
                className="px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold"
              >
                Kembali ke Hub Percakapan
              </button>
            </div>
          )}

          {/* END CONVERSATION DIALOG */}
          {endDialogOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="end-room-title"
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
            >
              <div className="bg-white border border-[#E7E5E0] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
                <h3 id="end-room-title" className="text-lg font-semibold text-[#141414]">
                  Akhiri Sesi Percakapan?
                </h3>
                <p className="text-xs text-[#747470] leading-relaxed">
                  Secara default, Signova menghapus pesan sesi setelah ruang ditutup. Jika Anda membutuhkan catatan sesi, persetujuan peserta wajib diberikan.
                </p>

                <label className="flex items-start gap-2.5 text-xs text-[#343432] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wantSaveHistory}
                    onChange={(e) => setWantSaveHistory(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>Simpan salinan riwayat percakapan ini secara opsional ke akun saya.</span>
                </label>

                {wantSaveHistory && (
                  <label className="flex items-start gap-2.5 text-xs text-[#343432] p-3 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={partnerConsentConfirmed}
                      onChange={(e) => setPartnerConsentConfirmed(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      Saya menyatakan lawan bicara telah menyetujui penyimpanan catatan percakapan ini.
                    </span>
                  </label>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEndDialogOpen(false)}
                    className="px-4 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium"
                  >
                    Kembali ke Percakapan
                  </button>
                  <button
                    type="button"
                    disabled={wantSaveHistory && !partnerConsentConfirmed}
                    onClick={() => {
                      setHistorySavedStatus(wantSaveHistory && partnerConsentConfirmed);
                      setEndDialogOpen(false);
                      setRoomStage('ended');
                    }}
                    className="px-4 py-2 rounded-full bg-[#B91C1C] text-white text-xs font-semibold disabled:opacity-40"
                  >
                    Akhiri Sekarang
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
