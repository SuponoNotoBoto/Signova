'use client';

import Link from 'next/link';
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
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
import { resolveModelAvailability } from '@/ai/sign-classifier';
import { useBrowserSignInference } from '@/hooks/useBrowserSignInference';
import { useIndonesianSpeechToText } from '@/hooks/useIndonesianSpeechToText';
import { speakIndonesian } from '@/lib/indonesian-speech';
import {
  buildNaturalIndonesianSuggestion,
  rankCandidatesWithContext,
} from '@/algorithms/context-ranking';
import { CameraWorkspace, type CameraSystemState } from '@/components/shared/CameraWorkspace';
import { VoiceInputButton } from '@/components/shared/VoiceInputButton';
import { useSignova } from '@/context/SignovaContext';
import { useToast } from '@/components/shared/ToastProvider';
import { createClient } from '@/lib/supabase/client';
import { SentenceTokenLinkedList, type SentenceToken } from '@/structures/linked-list';
import { ProcessingQueue } from '@/structures/queue';
import { HistoryStack } from '@/structures/stack';

type ConfidenceLevel = 'high' | 'verify' | 'low' | 'unknown';

interface ConversationMessage {
  id: string;
  sender: string;
  roleLabel: string;
  text: string;
  modality: 'Isyarat ke Teks' | 'Suara ke Teks' | 'Teks Manual';
  timestamp: string;
  isSelf: boolean;
}

function createClientMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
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

export const CommunicateFeature: React.FC<{ initialTab?: 'translator' | 'room' }> = ({
  initialTab = 'translator',
}) => {
  const supabase = useMemo(() => createClient(), []);
  const { user, vocabulary, contexts, recognitionGraph, aiModels } = useSignova();
  const toast = useToast();

  const modelStatus = useMemo(() => resolveModelAvailability(aiModels), [aiModels]);
  const browserInference = useBrowserSignInference(modelStatus.available);
  const [liveCapturedCandidates, setLiveCapturedCandidates] = useState<Array<{
    gloss: string;
    baseScore: number;
    vocabId?: string;
  }> | null>(null);
  const [lastCaptureStats, setLastCaptureStats] = useState<{
    frameCount: number;
    missingRatio: number;
    time: string;
  } | null>(null);

  const contextSelectId = useId();
  const insertTokenId = useId();
  const finalMsgId = useId();
  const manualFallbackId = useId();
  const roomJoinCodeId = useId();
  const roomMsgInputId = useId();

  const [tab, setTab] = useState<'translator' | 'room'>(initialTab);
  const [demoModeEnabled, setDemoModeEnabled] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraState, setCameraState] = useState<CameraSystemState>(
    modelStatus.available ? 'ready' : 'model_unavailable'
  );
  const effectiveCameraState: CameraSystemState =
    cameraState === 'model_unavailable' &&
    (modelStatus.available || browserInference.runtimeAvailable)
      ? 'ready'
      : cameraState;
  const [activeContext, setActiveContext] = useState<string>(user.defaultContext || 'umum');
  const [confidenceSim, setConfidenceSim] = useState<ConfidenceLevel>('high');
  const [presetIndex, setPresetIndex] = useState(2);

  const [tokens, setTokens] = useState<SentenceToken[]>([]);
  const undoStackRef = useRef(new HistoryStack<SentenceToken[]>(40));
  const redoStackRef = useRef(new HistoryStack<SentenceToken[]>(40));
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const [editingTokenId, setEditingTokenId] = useState<string | null>(null);
  const [editingTokenValue, setEditingTokenValue] = useState('');
  const [insertTokenInput, setInsertTokenInput] = useState('');
  const [manualFallbackInput, setManualFallbackInput] = useState('');
  const [correctionOpen, setCorrectionOpen] = useState(false);

  const aiSuggestion = buildNaturalIndonesianSuggestion(tokens);
  const [finalMessageOverride, setFinalMessageOverride] = useState<string | null>(null);
  const finalMessage = finalMessageOverride ?? aiSuggestion;
  const [isMessageConfirmed, setIsMessageConfirmed] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const [handsFreeMode, setHandsFreeMode] = useState(true);
  const [handsFreeStatus, setHandsFreeStatus] = useState<string | null>(null);
  const streakRef = useRef<{ gloss: string; count: number }>({ gloss: '', count: 0 });
  const lastAutoAddedRef = useRef<{ gloss: string; time: number }>({ gloss: '', time: 0 });
  const handsDownTimerRef = useRef<number | null>(null);
  const tokensRef = useRef(tokens);
  const finalMessageRef = useRef(finalMessage);
  const isMessageConfirmedRef = useRef(isMessageConfirmed);
  const handsFreeModeRef = useRef(handsFreeMode);

  useEffect(() => {
    tokensRef.current = tokens;
  }, [tokens]);
  useEffect(() => {
    finalMessageRef.current = finalMessage;
  }, [finalMessage]);
  useEffect(() => {
    isMessageConfirmedRef.current = isMessageConfirmed;
  }, [isMessageConfirmed]);
  useEffect(() => {
    handsFreeModeRef.current = handsFreeMode;
    if (!handsFreeMode && handsDownTimerRef.current !== null) {
      window.clearTimeout(handsDownTimerRef.current);
      handsDownTimerRef.current = null;
    }
  }, [handsFreeMode]);
  useEffect(() => {
    return () => {
      if (handsDownTimerRef.current !== null) {
        window.clearTimeout(handsDownTimerRef.current);
      }
    };
  }, []);

  const mutateTokens = (mutator: (list: SentenceTokenLinkedList) => void) => {
    undoStackRef.current.push(tokens.map((t) => ({ ...t })));
    redoStackRef.current.clear();
    const list = SentenceTokenLinkedList.fromArray(tokens);
    mutator(list);
    setTokens(list.toArray());
    setFinalMessageOverride(null);
    setIsMessageConfirmed(false);
    setCanUndo(!undoStackRef.current.isEmpty);
    setCanRedo(!redoStackRef.current.isEmpty);
  };

  const handleUndo = () => {
    const prev = undoStackRef.current.pop();
    if (!prev) return;
    redoStackRef.current.push(tokens.map((t) => ({ ...t })));
    setTokens(prev);
    setFinalMessageOverride(null);
    setIsMessageConfirmed(false);
    setCanUndo(!undoStackRef.current.isEmpty);
    setCanRedo(!redoStackRef.current.isEmpty);
  };

  const handleRedo = () => {
    const next = redoStackRef.current.pop();
    if (!next) return;
    undoStackRef.current.push(tokens.map((t) => ({ ...t })));
    setTokens(next);
    setFinalMessageOverride(null);
    setIsMessageConfirmed(false);
    setCanUndo(!undoStackRef.current.isEmpty);
    setCanRedo(!redoStackRef.current.isEmpty);
  };

  const lastTokenGloss = tokens.length > 0 ? tokens[tokens.length - 1].gloss : undefined;
  const hasLiveResult = !demoModeEnabled && Boolean(liveCapturedCandidates && liveCapturedCandidates.length > 0);
  const candidateSource = demoModeEnabled
    ? DEMO_CAPTURE_PRESETS[presetIndex].candidates
    : liveCapturedCandidates ?? [];
  const rawRanked = rankCandidatesWithContext(
    recognitionGraph,
    candidateSource,
    activeContext,
    lastTokenGloss
  );

  const adjustedCandidates = rawRanked.map((c, idx) => {
    let score = c.adjustedScore;
    if (demoModeEnabled) {
      if (confidenceSim === 'verify') score = Math.max(0.54, Number((score - 0.24).toFixed(2)));
      if (confidenceSim === 'low') score = Math.max(0.28, Number((score - 0.48).toFixed(2)));
      if (confidenceSim === 'unknown') score = idx === 0 ? 0.19 : 0.12;
    }
    return { ...c, adjustedScore: score };
  });

  const topCandidate = adjustedCandidates[0];
  const canShowCandidates =
    modelStatus.available || browserInference.runtimeAvailable || demoModeEnabled;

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
    const res = speakIndonesian(textToSpeak, user.speechRate || 1.0);
    setSpeechNotice(res.message);
  };

  const copyToClipboard = async (textToCopy: string) => {
    if (!textToCopy.trim()) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedFeedback(true);
      toast.success('Berhasil disalin', 'Teks telah disalin ke papan klip.');
      window.setTimeout(() => setCopiedFeedback(false), 1800);
    } catch {
      const msg = 'Penyalinan otomatis dibatasi peramban; silakan salin teks secara manual.';
      setSpeechNotice(msg);
      toast.error('Gagal menyalin', msg);
    }
  };

  // Speech-to-Text for Smart Sentence Builder & Conversation Room
  const [roomInputModality, setRoomInputModality] = useState<ConversationMessage['modality']>('Teks Manual');
  const builderSpeech = useIndonesianSpeechToText((transcript) => {
    setFinalMessageOverride((prev) => {
      const base = (prev ?? aiSuggestion).trim();
      return base ? `${base} ${transcript}` : transcript;
    });
    setIsMessageConfirmed(false);
  });

  // Realtime Conversation Room State
  const [roomMode, setRoomMode] = useState<'hub' | 'create' | 'join' | 'single' | 'dual'>('hub');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [activeParticipantId, setActiveParticipantId] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [roomStatusNotice, setRoomStatusNotice] = useState<string | null>(null);
  const [roomHistoryConsent, setRoomHistoryConsent] = useState(false);
  const [roomEnded, setRoomEnded] = useState(false);
  const [roomInputText, setRoomInputText] = useState('');
  const roomSpeech = useIndonesianSpeechToText((transcript) => {
    setRoomInputText((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
    setRoomInputModality('Suara ke Teks');
  });
  const [singleDeviceTurn, setSingleDeviceTurn] = useState<'signer' | 'listener'>('signer');
  const messageQueueRef = useRef(new ProcessingQueue<ConversationMessage>());
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const tabRef = useRef(tab);
  const roomModeRef = useRef(roomMode);
  const prevSyncedGestureRef = useRef('');

  useEffect(() => {
    tabRef.current = tab;
  }, [tab]);
  useEffect(() => {
    roomModeRef.current = roomMode;
  }, [roomMode]);

  const inActiveRoom = tab === 'room' && (roomMode === 'single' || roomMode === 'dual');
  useEffect(() => {
    if (!inActiveRoom) return;
    const trimmed = finalMessage.trim();
    if (!trimmed) {
      prevSyncedGestureRef.current = '';
      return;
    }
    if (finalMessage !== prevSyncedGestureRef.current) {
      prevSyncedGestureRef.current = finalMessage;
      setRoomInputText(finalMessage);
      setRoomInputModality('Isyarat ke Teks');
    }
  }, [finalMessage, inActiveRoom]);

  useEffect(() => {
    if (!activeRoomId || !user.id) return;
    const channel = supabase
      .channel(`room-messages-${activeRoomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'conversation_messages',
          filter: `room_id=eq.${activeRoomId}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string;
            sender_user_id: string;
            message_type: string;
            content: string;
            created_at: string;
          };
          setMessages((prev) => {
            if (prev.some((m) => m.id === row.id)) return prev;
            const modLabel =
              row.message_type === 'sign_to_text'
                ? 'Isyarat ke Teks'
                : row.message_type === 'speech_to_text'
                  ? 'Suara ke Teks'
                  : 'Teks Manual';
            return [
              ...prev,
              {
                id: row.id,
                sender: row.sender_user_id === user.id ? 'Anda' : 'Lawan Bicara',
                roleLabel: row.sender_user_id === user.id ? 'Pengirim' : 'Peserta',
                text: row.content,
                modality: modLabel,
                timestamp: new Date(row.created_at).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
                isSelf: row.sender_user_id === user.id,
              },
            ];
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [activeRoomId, supabase, user.id]);

  const handleCreateRoom = async (modeType: 'single' | 'dual') => {
    setRoomStatusNotice(null);
    setRoomEnded(false);

    if (modeType === 'single') {
      setActiveRoomId(null);
      setRoomCode('LOKAL-1P');
      setMessages([]);
      setRoomMode('single');
      toast.success('Ruang 1 Perangkat siap', 'Anda dapat langsung bergantian menyampaikan pesan.');
      return;
    }

    if (!user.id) {
      toast.error('Sesi belum aktif', 'Masuk akun atau gunakan Mode 1 Perangkat.');
      return;
    }

    const toastId = toast.loading('Membuat ruang percakapan...', 'Menyiapkan kode ruang 2 perangkat');
    const generated = `SNV-${Math.floor(100 + Math.random() * 899)}`;
    const { data: room, error } = await supabase
      .from('conversation_rooms')
      .insert({
        room_code: generated,
        created_by: user.id,
        mode: 'dual',
        status: 'active',
        history_enabled: roomHistoryConsent,
      })
      .select()
      .single();

    if (error || !room) {
      const errMsg = error?.message ?? 'Gagal membuat ruang percakapan.';
      toast.update(toastId, { type: 'error', title: 'Gagal membuat ruang', description: errMsg });
      return;
    }

    const { data: participant, error: partErr } = await supabase
      .from('room_participants')
      .insert({
        room_id: room.id,
        user_id: user.id,
        display_name: user.name,
        role_label: 'Pembuat Ruang',
        history_consent: roomHistoryConsent,
      })
      .select()
      .single();

    if (partErr || !participant) {
      const errMsg = partErr?.message ?? 'Gagal mendaftarkan peserta ruang.';
      toast.update(toastId, { type: 'error', title: 'Gagal membuat ruang', description: errMsg });
      return;
    }

    setActiveRoomId(room.id);
    setActiveParticipantId(participant.id);
    setRoomCode(room.room_code);
    setMessages([]);
    setRoomMode('dual');
    setRoomStatusNotice(`Ruang ${room.room_code} aktif. Bagikan kode ini kepada lawan bicara.`);
    toast.update(toastId, {
      type: 'success',
      title: `Ruang ${room.room_code} dibuat`,
      description: 'Bagikan kode ruang ini kepada lawan bicara.',
    });
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoomStatusNotice(null);

    if (!user.id) {
      toast.error('Sesi belum aktif', 'Silakan masuk akun atau aktifkan sesi Tamu untuk bergabung ke ruang kode.');
      return;
    }
    if (!joinCodeInput.trim()) {
      toast.error('Kode ruang kosong', 'Masukkan kode ruang percakapan.');
      return;
    }

    const normalizedCode = joinCodeInput.trim().toUpperCase();
    const toastId = toast.loading('Bergabung ke ruang...', `Mencari ruang ${normalizedCode}`);

    const { data: joinedRoomId, error } = await supabase.rpc('join_room_by_code', {
      p_room_code: normalizedCode,
      p_display_name: user.name,
      p_role_label: 'Lawan Bicara',
    });

    if (error || !joinedRoomId) {
      const errMsg = error?.message ?? 'Ruang tidak ditemukan atau sudah berakhir.';
      toast.update(toastId, { type: 'error', title: 'Gagal bergabung', description: errMsg });
      return;
    }

    toast.update(toastId, {
      type: 'success',
      title: `Terhubung ke ruang ${normalizedCode}`,
      description: 'Anda dapat langsung mengirim dan menerima pesan.',
    });

    const { data: part } = await supabase
      .from('room_participants')
      .select('id')
      .eq('room_id', joinedRoomId)
      .eq('user_id', user.id)
      .single();

    const { data: existingMsgs } = await supabase
      .from('conversation_messages')
      .select('*')
      .eq('room_id', joinedRoomId)
      .order('created_at', { ascending: true });

    setActiveRoomId(joinedRoomId);
    setActiveParticipantId(part?.id ?? null);
    setRoomCode(joinCodeInput.trim().toUpperCase());
    setRoomEnded(false);
    setMessages(
      (existingMsgs ?? []).map((m) => ({
        id: m.id,
        sender: m.sender_user_id === user.id ? 'Anda' : 'Lawan Bicara',
        roleLabel: m.sender_user_id === user.id ? 'Anda' : 'Peserta',
        text: m.content,
        modality:
          m.message_type === 'sign_to_text'
            ? 'Isyarat ke Teks'
            : m.message_type === 'speech_to_text'
              ? 'Suara ke Teks'
              : 'Teks Manual',
        timestamp: new Date(m.created_at).toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        isSelf: m.sender_user_id === user.id,
      }))
    );
    setRoomMode('dual');
  };

  const enqueueAndSendRoomMessage = async (
    textToSend: string,
    modality: ConversationMessage['modality']
  ): Promise<boolean> => {
    if (!textToSend.trim() || roomEnded) return false;
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const newMsg: ConversationMessage = {
      id: createClientMessageId(),
      sender: roomMode === 'single' ? (singleDeviceTurn === 'signer' ? 'Penutur Isyarat' : 'Lawan Bicara') : 'Anda',
      roleLabel: roomMode === 'single' ? 'Giliran 1 Perangkat' : 'Pengirim',
      text: textToSend.trim(),
      modality,
      timestamp: nowTime,
      isSelf: roomMode === 'single' ? singleDeviceTurn === 'signer' : true,
    };

    messageQueueRef.current.enqueue(newMsg);
    const flushed = messageQueueRef.current.dequeue();

    if (roomMode === 'dual' && activeRoomId && activeParticipantId && user.id) {
      const dbType =
        modality === 'Isyarat ke Teks'
          ? 'sign_to_text'
          : modality === 'Suara ke Teks'
            ? 'speech_to_text'
            : 'manual_text';

      const { data: inserted, error } = await supabase
        .from('conversation_messages')
        .insert({
          room_id: activeRoomId,
          sender_participant_id: activeParticipantId,
          sender_user_id: user.id,
          message_type: dbType,
          content: textToSend.trim(),
        })
        .select()
        .single();

      if (error) {
        toast.error('Gagal mengirim pesan', error.message);
        return false;
      }
      if (inserted) {
        setMessages((prev) =>
          prev.some((m) => m.id === inserted.id)
            ? prev
            : [...prev, { ...(flushed ?? newMsg), id: inserted.id }]
        );
      }
    } else if (flushed) {
      setMessages((prev) => [...prev, flushed]);
    }
    setRoomInputText('');
    setRoomInputModality('Teks Manual');
    prevSyncedGestureRef.current = '';
    if (modality === 'Isyarat ke Teks') {
      setTokens([]);
      setFinalMessageOverride(null);
      setIsMessageConfirmed(false);
    }
    return true;
  };

  const sendSignedSentenceToRoom = async () => {
    const text = finalMessage.trim();
    if (!text || roomEnded) return;
    setIsMessageConfirmed(true);
    const sent = await enqueueAndSendRoomMessage(text, 'Isyarat ke Teks');
    if (sent) {
      mutateTokens((list) => {
        for (const t of list.toArray()) list.removeById(t.id);
      });
      setFinalMessageOverride(null);
      setIsMessageConfirmed(false);
    }
  };

  const handleLandmarkResult = (
    seq: number[][],
    stats: { frameCount: number; missingRatio: number; timestampMs?: number }
  ) => {
    setLastCaptureStats({
      frameCount: stats.frameCount,
      missingRatio: stats.missingRatio,
      time: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    });
    if (stats.frameCount === 0 || stats.missingRatio > 0.85) {
      setCameraState('no_hand');
      return;
    }
    setCameraState('ready');
    if (browserInference.runtimeAvailable) {
      const predicted = browserInference.classifySequence(seq, 4);
      const formatted = predicted.map((c) => {
        const matchedVocab = vocabulary.find(
          (v) => v.gloss.toUpperCase() === c.gloss.toUpperCase()
        );
        return {
          gloss: c.gloss,
          baseScore: c.score,
          vocabId: matchedVocab?.id,
        };
      });
      setLiveCapturedCandidates(formatted);

      if (handsFreeModeRef.current && !demoModeEnabled && formatted.length > 0) {
        const curTokens = tokensRef.current;
        const curLast = curTokens.length > 0 ? curTokens[curTokens.length - 1].gloss : undefined;
        const rankedNow = rankCandidatesWithContext(
          recognitionGraph,
          formatted,
          activeContext,
          curLast
        );
        const top = rankedNow[0];
        if (top && top.adjustedScore >= 0.35) {
          if (streakRef.current.gloss === top.gloss) {
            streakRef.current.count += 1;
          } else {
            streakRef.current = { gloss: top.gloss, count: 1 };
          }
          setHandsFreeStatus(
            `Mode Hands-Free: menstabilkan "${top.gloss}" (${streakRef.current.count}/2)...`
          );
          const now = stats.timestampMs ?? 0;
          const cooldownPassed = now - lastAutoAddedRef.current.time >= 2200;
          const notImmediateRepeat =
            lastAutoAddedRef.current.gloss !== top.gloss ||
            now - lastAutoAddedRef.current.time >= 4500;

          if (streakRef.current.count >= 2 && cooldownPassed && notImmediateRepeat) {
            undoStackRef.current.push(curTokens.map((t) => ({ ...t })));
            redoStackRef.current.clear();
            const list = SentenceTokenLinkedList.fromArray(curTokens);
            list.append({
              id: `tok-${now}`,
              gloss: top.gloss,
              source: 'recognition',
              confidence: top.adjustedScore,
            });
            setTokens(list.toArray());
            setFinalMessageOverride(null);
            setIsMessageConfirmed(false);
            setCanUndo(!undoStackRef.current.isEmpty);
            setCanRedo(!redoStackRef.current.isEmpty);
            lastAutoAddedRef.current = { gloss: top.gloss, time: now };
            streakRef.current = { gloss: '', count: 0 };
            setHandsFreeStatus(`Otomatis ditambahkan ke kalimat: "${top.gloss}"`);
          }
        } else {
          streakRef.current = { gloss: '', count: 0 };
        }
      }
    }
  };

  const handleHandPresenceChange = (handsCount: number) => {
    if (!handsFreeModeRef.current || demoModeEnabled) return;
    if (handsCount > 0) {
      if (handsDownTimerRef.current !== null) {
        window.clearTimeout(handsDownTimerRef.current);
        handsDownTimerRef.current = null;
        setHandsFreeStatus('Tangan terdeteksi kembali, melanjutkan penyusunan kalimat...');
      }
      return;
    }

    if (
      tokensRef.current.length > 0 &&
      !isMessageConfirmedRef.current &&
      handsDownTimerRef.current === null
    ) {
      setHandsFreeStatus(
        'Tangan turun: mengonfirmasi dan membacakan kalimat otomatis dalam 2,5 detik...'
      );
      handsDownTimerRef.current = window.setTimeout(() => {
        handsDownTimerRef.current = null;
        if (!handsFreeModeRef.current || tokensRef.current.length === 0) return;
        const msg = finalMessageRef.current.trim();
        if (!msg) return;
        setIsMessageConfirmed(true);
        const res = speakIndonesian(msg, user.speechRate || 1.0);
        setSpeechNotice(res.message);
        if (
          tabRef.current === 'room' &&
          (roomModeRef.current === 'single' || roomModeRef.current === 'dual')
        ) {
          prevSyncedGestureRef.current = msg;
          setRoomInputText(msg);
          setRoomInputModality('Isyarat ke Teks');
          setHandsFreeStatus(`Hasil isyarat masuk ke Room Chat Signova: "${msg}"`);
        } else {
          setHandsFreeStatus(`Kalimat dibacakan otomatis: "${msg}"`);
        }
      }, 2500);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E7E5E0]">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E5EAAE] text-[#141414] text-xs font-semibold">
            Signova Communicate
          </span>
          <h1 className="text-[28px] font-semibold tracking-tight text-[#141414] mt-2">
            Ruang Komunikasi BISINDO
          </h1>
          <p className="text-sm text-[#595955]">
            Pengenalan isyarat terisolasi, Context Graph, Sentence Builder, dan ruang percakapan
            dua arah.
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2.5 self-start md:self-end">
          <div className="inline-flex flex-wrap gap-1 bg-white border border-[#E7E5E0] p-1 rounded-full">
            {(
              [
                { id: 'translator', label: 'Penerjemah Langsung' },
                { id: 'room', label: 'Ruang Percakapan' },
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

          {tab === 'room' && (roomMode === 'single' || roomMode === 'dual') && (
            <div className="inline-flex items-center gap-2.5 bg-white border border-[#E7E5E0] p-1 pl-4 pr-1.5 rounded-full shadow-[0_2px_10px_rgba(20,20,20,0.03)]">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  roomMode === 'single' ? 'bg-[#141414]' : 'bg-[#16805B]'
                }`}
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-[#595955]">
                {roomMode === 'single' ? 'Ruang 1 Perangkat' : 'Ruang Realtime'}
              </span>
              {roomMode === 'dual' && roomCode && (
                <button
                  type="button"
                  onClick={() => void copyToClipboard(roomCode)}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-full bg-[#E5EAAE] hover:bg-[#dbe297] text-[#141414] font-mono text-xs font-bold tracking-wider transition"
                  aria-label={`Salin kode ruang ${roomCode}`}
                  title="Klik untuk menyalin kode ruang"
                >
                  <span>{roomCode}</span>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {(tab === 'translator' || (tab === 'room' && (roomMode === 'single' || roomMode === 'dual'))) && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 space-y-4">
            <CameraWorkspace
              moduleAccent="lime"
              isCapturing={isCapturing}
              onToggleCapture={(next) => {
                setIsCapturing(next);
                if (!next && canShowCandidates && demoModeEnabled) {
                  setPresetIndex((i) => (i + 1) % DEMO_CAPTURE_PRESETS.length);
                }
              }}
              systemState={effectiveCameraState}
              onSystemStateChange={setCameraState}
              demoModeEnabled={demoModeEnabled}
              onToggleDemoMode={setDemoModeEnabled}
              onCapturedLandmarks={handleLandmarkResult}
              onLiveSlidingWindow={handleLandmarkResult}
              onHandPresenceChange={handleHandPresenceChange}
              detectedOverlay={
                canShowCandidates &&
                effectiveCameraState === 'ready' &&
                topCandidate &&
                topCandidate.adjustedScore >= 0.25
                  ? {
                      gloss: topCandidate.gloss,
                      confidence: topCandidate.adjustedScore,
                      subtitle: 'Isyarat Terdeteksi',
                    }
                  : null
              }
            />

            <div className="bg-white border border-[#E7E5E0] rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[#141414]">
                    Konteks Situasi (Context-Aware Recognition)
                  </h2>
                  <p className="text-xs text-[#595955]">
                    Membantu pengurutan kandidat yang relevan tanpa memaksa prediksi di luar hasil
                    model.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor={contextSelectId} className="text-xs font-medium text-[#343432]">
                    Konteks:
                  </label>
                  <select
                    id={contextSelectId}
                    value={activeContext}
                    onChange={(e) => setActiveContext(e.target.value)}
                    className="text-xs bg-[#F8F7F4] border border-[#858580] rounded-lg px-2.5 py-1.5 font-medium text-[#141414]"
                  >
                    {contexts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {demoModeEnabled && (
                <div className="pt-3 border-t border-[#E7E5E0] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-mono text-[#595955]">Simulasi Demonstrasi:</span>
                    {DEMO_CAPTURE_PRESETS.map((p, idx) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setPresetIndex(idx)}
                        className={`px-2.5 py-1 rounded-md text-xs font-mono border transition ${
                          presetIndex === idx
                            ? 'bg-[#E5EAAE] border-[#141414] text-[#141414] font-semibold'
                            : 'bg-[#F8F7F4] border-[#E7E5E0] text-[#343432]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-[#595955]">Kepercayaan:</span>
                    {(
                      [
                        { id: 'high', label: 'Tinggi' },
                        { id: 'verify', label: 'Sedang' },
                        { id: 'low', label: 'Rendah' },
                        { id: 'unknown', label: 'Tidak Dikenali' },
                      ] as const
                    ).map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setConfidenceSim(lvl.id)}
                        className={`px-2.5 py-1 rounded text-xs font-medium border ${
                          confidenceSim === lvl.id
                            ? 'bg-[#141414] text-white border-[#141414]'
                            : 'bg-white border-[#E7E5E0] text-[#343432]'
                        }`}
                      >
                        {lvl.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="xl:col-span-5 space-y-4">
            {tab === 'room' && (roomMode === 'single' || roomMode === 'dual') && (
              <section className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E7E5E0]">
                  <h2 className="text-sm font-semibold text-[#141414]">
                    {roomStatusNotice || 'Linimasa Percakapan Terkonfirmasi'}
                  </h2>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {roomMode === 'single' && (
                      <button
                        type="button"
                        onClick={() =>
                          setSingleDeviceTurn((t) => (t === 'signer' ? 'listener' : 'signer'))
                        }
                        className="px-3 py-1.5 rounded-full bg-[#E5EAAE] text-[#141414] text-[11px] font-semibold"
                      >
                        Giliran: {singleDeviceTurn === 'signer' ? 'Penutur Isyarat' : 'Lawan Bicara'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setRoomEnded(true);
                        setRoomMode('hub');
                        setActiveRoomId(null);
                      }}
                      className="px-3 py-1.5 rounded-full border border-[#B91C1C]/40 text-[11px] font-medium text-[#B91C1C]"
                    >
                      Akhiri Sesi
                    </button>
                  </div>
                </div>

                {messages.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#F8F7F4] border border-dashed border-[#858580] text-center text-xs text-[#595955]">
                    Belum ada pesan terkirim dalam sesi ini. Susun isyarat lewat kamera atau ketik
                    pesan di bawah.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-3 rounded-xl border ${
                          m.isSelf
                            ? 'bg-[#E5EAAE]/45 border-[#D4DBA0] ml-auto max-w-[88%]'
                            : 'bg-[#F8F7F4] border-[#E7E5E0] mr-auto max-w-[88%]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] text-[#595955] mb-1">
                          <span className="font-semibold text-[#141414]">{m.sender}</span>
                          <span className="font-mono">
                            {m.modality} : {m.timestamp}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#141414]">{m.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void enqueueAndSendRoomMessage(roomInputText, roomInputModality);
                  }}
                  className="space-y-2 pt-3 border-t border-[#E7E5E0]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={roomMsgInputId} className="text-[11px] font-medium text-[#595955]">
                      Room Chat Signova
                    </label>
                    {roomInputModality === 'Isyarat ke Teks' && roomInputText.trim() && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E5EAAE] text-[#141414] text-[10px] font-semibold">
                        Hasil Isyarat siap dikirim
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      id={roomMsgInputId}
                      type="text"
                      value={roomInputText}
                      onChange={(e) => {
                        setRoomInputText(e.target.value);
                        if (roomInputModality !== 'Isyarat ke Teks' || !e.target.value.trim()) {
                          setRoomInputModality('Teks Manual');
                        }
                      }}
                      placeholder="Room Chat Signova — ketik pesan atau hasil isyarat..."
                      className="flex-1 min-w-[160px] px-3 py-2 min-h-[38px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs sm:text-sm"
                    />
                    <VoiceInputButton
                      compact
                      isListening={roomSpeech.isListening}
                      onClick={roomSpeech.toggleListening}
                      label="Suara ke Teks"
                    />
                    {finalMessage.trim() && (
                      <button
                        type="button"
                        onClick={() => void sendSignedSentenceToRoom()}
                        className="px-3.5 py-2 min-h-[38px] rounded-full bg-[#E5EAAE] text-[#141414] text-xs font-semibold"
                      >
                        Kirim Hasil Isyarat
                      </button>
                    )}
                    <button
                      type="submit"
                      className="signova-btn-luminous inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-full bg-[#141414] text-white text-xs font-medium"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      Kirim
                    </button>
                  </div>
                  {roomSpeech.statusNote && (
                    <p role="status" className="text-[11px] text-[#595955]">
                      {roomSpeech.statusNote}
                    </p>
                  )}
                </form>
              </section>
            )}

            <section className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#141414]">
                  Kandidat Pengenalan Isyarat
                </h2>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#141414] px-2.5 py-1 rounded-full bg-[#F8F7F4] border border-[#E7E5E0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={handsFreeMode}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setHandsFreeMode(checked);
                        setHandsFreeStatus(
                          checked
                            ? 'Mode Hands-Free aktif: kata stabil otomatis masuk ke kalimat & dibacakan saat tangan turun.'
                            : null
                        );
                      }}
                    />
                    <span>Hands-Free (Tanpa Klik)</span>
                  </label>
                  <span className="text-[11px] font-mono text-[#595955]">
                    {demoModeEnabled ? 'Mode Demonstrasi' : modelStatus.available ? 'Model Aktif' : 'Model Belum Tersedia'}
                  </span>
                </div>
              </div>

              {handsFreeStatus && (
                <div
                  role="status"
                  className="p-2.5 rounded-xl bg-[#E5EAAE]/45 border border-[#D4DBA0] text-xs font-medium text-[#141414]"
                >
                  {handsFreeStatus}
                </div>
              )}

              {!canShowCandidates ? (
                <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#8A5205] shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-xs text-[#343432] leading-relaxed">{modelStatus.note}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDemoModeEnabled(true);
                        setCameraState('ready');
                      }}
                      className="signova-btn-luminous px-3.5 py-2 min-h-[38px] rounded-full bg-[#141414] text-white text-xs font-medium"
                    >
                      Aktifkan Mode Demonstrasi
                    </button>
                    <Link
                      href="/lens"
                      className="px-3.5 py-2 min-h-[38px] inline-flex items-center rounded-full border border-[#858580] text-xs font-medium text-[#141414]"
                    >
                      Buka Kamus Manual
                    </Link>
                  </div>
                </div>
              ) : effectiveCameraState === 'no_hand' || effectiveCameraState === 'model_unavailable' ? (
                <div className="p-4 rounded-xl bg-[#8A5205]/10 border border-[#8A5205]/30 text-xs text-[#343432]">
                  {effectiveCameraState === 'no_hand'
                    ? 'Tidak ada tangan terdeteksi pada bingkai kamera. Silakan posisikan tangan atau gunakan input manual di bawah.'
                    : 'Model AI belum tersedia untuk status uji ini.'}
                </div>
              ) : confidenceSim === 'unknown' || confidenceSim === 'low' ? (
                <div className="p-4 rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/30 space-y-2.5">
                  <div className="text-sm font-semibold text-[#B91C1C]">Isyarat belum dikenali.</div>
                  <p className="text-xs text-[#343432]">
                    Periksa kembali hasil pengenalan atau ketik kata secara manual pada penyusun
                    kalimat.
                  </p>
                  <button
                    type="button"
                    onClick={() => setConfidenceSim('high')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#858580] text-xs font-medium text-[#141414]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Ulangi Tangkapan
                  </button>
                </div>
              ) : !demoModeEnabled && !hasLiveResult ? (
                <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-2 text-xs text-[#343432]">
                  <div className="font-semibold text-[#141414]">Siap Menangkap Isyarat</div>
                  <p className="leading-relaxed">
                    Klik <strong>Aktifkan Kamera</strong> dan arahkan tangan ke depan kamera.
                    Pengenalan isyarat langsung aktif otomatis setiap ~1 detik untuk{' '}
                    <strong>32 kosakata WL-BISINDO</strong> (misalnya:{' '}
                    <em>AIR, BELAJAR, MAAF, MAKAN, RUMAH, SAYA, SELAMAT PAGI, TERIMA KASIH</em>).
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {lastCaptureStats && !demoModeEnabled && (
                    <div className="text-[11px] font-mono text-[#595955]">
                      Tangkapan terakhir ({lastCaptureStats.time}): {lastCaptureStats.frameCount}{' '}
                      frame, deteksi tangan{' '}
                      {Math.round((1 - lastCaptureStats.missingRatio) * 100)}%
                    </div>
                  )}
                  <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-[#595955]">
                        Kandidat Utama {topCandidate.contextAssisted ? '(Dibantu Konteks)' : ''}
                      </span>
                      <span className="text-xs font-mono font-semibold text-[#16805B]">
                        Skor {Math.round(topCandidate.adjustedScore * 100)}%
                      </span>
                    </div>
                    <div className="text-2xl font-semibold text-[#141414] mt-1">
                      {topCandidate.gloss}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          confirmCandidateToken(topCandidate.gloss, topCandidate.adjustedScore)
                        }
                        className="signova-btn-luminous inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-full bg-[#141414] text-white text-xs font-medium"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Tambahkan ke Kalimat
                      </button>
                      <button
                        type="button"
                        onClick={() => setCorrectionOpen((o) => !o)}
                        className="px-3.5 py-2 min-h-[38px] rounded-full border border-[#858580] text-xs font-medium text-[#141414]"
                      >
                        Pilih Alternatif
                      </button>
                    </div>
                  </div>

                  {correctionOpen && (
                    <div className="p-3 rounded-xl bg-white border border-[#E7E5E0] space-y-2">
                      <div className="text-xs font-semibold text-[#343432]">
                        Kandidat Alternatif:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {adjustedCandidates.slice(1).map((cand) => (
                          <button
                            key={cand.gloss}
                            type="button"
                            onClick={() => confirmCandidateToken(cand.gloss, cand.adjustedScore)}
                            className="px-3 py-1.5 rounded-lg bg-[#F8F7F4] border border-[#858580] text-xs font-medium text-[#141414] hover:bg-[#E5EAAE]"
                          >
                            {cand.gloss} ({Math.round(cand.adjustedScore * 100)}%)
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-3 border-t border-[#E7E5E0]">
                <label htmlFor={manualFallbackId} className="block text-xs font-semibold text-[#141414] mb-1">
                  Fallback Input Kata Manual
                </label>
                <div className="flex gap-2">
                  <input
                    id={manualFallbackId}
                    type="text"
                    value={manualFallbackInput}
                    onChange={(e) => setManualFallbackInput(e.target.value)}
                    placeholder="Contoh: BANTUAN"
                    className="flex-1 px-3 py-2 min-h-[40px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs"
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
                    }}
                    className="px-4 py-2 min-h-[40px] rounded-xl bg-[#141414] text-white text-xs font-medium"
                  >
                    Tambah
                  </button>
                </div>
              </div>
            </section>

            <section className="bg-white border border-[#E7E5E0] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#141414]">
                  Smart Sentence Builder
                </h2>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!canUndo}
                    onClick={handleUndo}
                    aria-label="Urungkan perubahan token"
                    className="p-2 rounded-lg border border-[#858580] text-[#141414] disabled:opacity-40"
                  >
                    <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={!canRedo}
                    onClick={handleRedo}
                    aria-label="Ulangi perubahan token"
                    className="p-2 rounded-lg border border-[#858580] text-[#141414] disabled:opacity-40"
                  >
                    <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={tokens.length === 0}
                    onClick={() =>
                      mutateTokens((list) => {
                        for (const t of list.toArray()) list.removeById(t.id);
                      })
                    }
                    aria-label="Bersihkan seluruh token"
                    className="p-2 rounded-lg border border-[#858580] text-[#B91C1C] disabled:opacity-40"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {tokens.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#F8F7F4] border border-dashed border-[#858580] text-center text-xs text-[#595955]">
                  Belum ada token kalimat. Tambahkan kandidat pengenalan atau ketik kata secara
                  manual.
                </div>
              ) : (
                <div className="space-y-2">
                  {tokens.map((tok, idx) => (
                    <div
                      key={tok.id}
                      className="p-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex flex-wrap items-center justify-between gap-2"
                    >
                      {editingTokenId === tok.id ? (
                        <div className="flex-1 flex gap-1.5">
                          <label htmlFor={`edit-${tok.id}`} className="sr-only">
                            Ubah kata token
                          </label>
                          <input
                            id={`edit-${tok.id}`}
                            type="text"
                            value={editingTokenValue}
                            onChange={(e) => setEditingTokenValue(e.target.value)}
                            className="flex-1 px-2.5 py-1 rounded-lg bg-white border border-[#141414] text-xs font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              mutateTokens((list) => list.updateGloss(tok.id, editingTokenValue));
                              setEditingTokenId(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#141414] text-white text-xs"
                          >
                            Simpan
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono text-[#595955]">{idx + 1}.</span>
                          <span className="font-mono text-xs font-semibold text-[#141414]">
                            {tok.gloss}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#E7E5E0] text-[#595955]">
                            {tok.source === 'recognition' ? 'Pengenalan' : 'Manual'}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => mutateTokens((list) => list.move(tok.id, 'left'))}
                          aria-label={`Geser ${tok.gloss} ke atas`}
                          className="p-1.5 rounded border border-[#E7E5E0] bg-white text-[#141414] disabled:opacity-35"
                        >
                          <MoveLeft className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === tokens.length - 1}
                          onClick={() => mutateTokens((list) => list.move(tok.id, 'right'))}
                          aria-label={`Geser ${tok.gloss} ke bawah`}
                          className="p-1.5 rounded border border-[#E7E5E0] bg-white text-[#141414] disabled:opacity-35"
                        >
                          <MoveRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTokenId(tok.id);
                            setEditingTokenValue(tok.gloss);
                          }}
                          aria-label={`Edit token ${tok.gloss}`}
                          className="p-1.5 rounded border border-[#E7E5E0] bg-white text-[#141414]"
                        >
                          <Edit3 className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => mutateTokens((list) => list.removeById(tok.id))}
                          aria-label={`Hapus token ${tok.gloss}`}
                          className="p-1.5 rounded border border-[#E7E5E0] bg-white text-[#B91C1C]"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-[#595955]">
                  KATA CEPAT (1 KLIK TAMBAH KE KALIMAT):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'HALO',
                    'TERIMA KASIH',
                    'MAAF',
                    'TOLONG',
                    'SAYA',
                    'MAKAN',
                    'MINUM',
                    'RUMAH',
                    'YA',
                    'TIDAK',
                  ].map((word) => (
                    <button
                      key={word}
                      type="button"
                      onClick={() =>
                        mutateTokens((list) =>
                          list.append({
                            id: `tok-${Date.now()}-${word}`,
                            gloss: word,
                            source: 'manual',
                          })
                        )
                      }
                      className="px-2.5 py-1 rounded-full bg-[#F8F7F4] border border-[#E7E5E0] hover:bg-[#E5EAAE] text-[11px] font-medium text-[#141414] transition"
                    >
                      + {word}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <label htmlFor={insertTokenId} className="sr-only">
                  Sisipkan kata baru ke urutan token
                </label>
                <input
                  id={insertTokenId}
                  type="text"
                  value={insertTokenInput}
                  onChange={(e) => setInsertTokenInput(e.target.value)}
                  placeholder="Sisipkan kata (contoh: BISINDO)"
                  className="flex-1 px-3 py-2 min-h-[38px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs"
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
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-[#858580] text-xs font-medium text-[#141414]"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Sisipkan
                </button>
              </div>

              <div className="pt-3 border-t border-[#E7E5E0] space-y-2.5">
                <label htmlFor={finalMsgId} className="block text-xs font-semibold text-[#141414]">
                  Kalimat Akhir (Edit & Konfirmasi Wajib Sebelum Suara / Kirim)
                </label>
                <textarea
                  id={finalMsgId}
                  rows={2}
                  value={finalMessage}
                  onChange={(e) => {
                    setFinalMessageOverride(e.target.value);
                    setIsMessageConfirmed(false);
                  }}
                  placeholder="Hasil penyusunan kalimat akan muncul di sini..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F8F7F4] border border-[#858580] text-sm text-[#141414]"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!finalMessage.trim()}
                    onClick={() => setIsMessageConfirmed(true)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-xs font-semibold transition disabled:opacity-45 ${
                      isMessageConfirmed
                        ? 'bg-[#16805B] text-white'
                        : 'bg-[#141414] text-white hover:bg-[#2A2A28]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {isMessageConfirmed ? 'Pesan Dikonfirmasi' : 'Konfirmasi Pesan'}
                  </button>

                  <button
                    type="button"
                    disabled={!isMessageConfirmed}
                    onClick={() => speakText(finalMessage)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full border border-[#858580] text-xs font-medium text-[#141414] disabled:opacity-45"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Bacakan Suara
                  </button>

                  <button
                    type="button"
                    disabled={!isMessageConfirmed}
                    onClick={() => void copyToClipboard(finalMessage)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full border border-[#858580] text-xs font-medium text-[#141414] disabled:opacity-45"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    {copiedFeedback ? 'Tersalin' : 'Salin'}
                  </button>

                  <VoiceInputButton
                    isListening={builderSpeech.isListening}
                    onClick={builderSpeech.toggleListening}
                    label="Suara ke Teks"
                  />

                  {tab === 'room' && (roomMode === 'single' || roomMode === 'dual') && (
                    <button
                      type="button"
                      disabled={!finalMessage.trim()}
                      onClick={() => void sendSignedSentenceToRoom()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#E5EAAE] text-[#141414] border border-[#141414]/20 text-xs font-semibold disabled:opacity-45"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      Kirim ke Chat Ruang
                    </button>
                  )}
                </div>

                {builderSpeech.statusNote && (
                  <p role="status" className="text-xs text-[#595955]">
                    {builderSpeech.statusNote}
                  </p>
                )}

                {speechNotice && (
                  <p role="status" className="text-xs text-[#16805B]">
                    {speechNotice}
                  </p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {tab === 'room' && roomMode === 'hub' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 flex flex-col justify-between gap-4">
                <div>
                  <Smartphone className="w-5 h-5 text-[#141414] mb-3" aria-hidden="true" />
                  <h2 className="text-base font-semibold">Mode 1 Perangkat (Bergantian)</h2>
                  <p className="text-xs text-[#595955] mt-1.5 leading-relaxed">
                    Cocok untuk percakapan tatap muka langsung pada satu layar tanpa perlu kode ruang.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCreateRoom('single')}
                  className="signova-btn-luminous w-full py-2.5 min-h-[42px] rounded-full bg-[#141414] text-white text-xs font-medium"
                >
                  Mulai Mode 1 Perangkat
                </button>
              </div>

              <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 flex flex-col justify-between gap-4">
                <div>
                  <QrCode className="w-5 h-5 text-[#141414] mb-3" aria-hidden="true" />
                  <h2 className="text-base font-semibold">Buat Ruang 2 Perangkat</h2>
                  <p className="text-xs text-[#595955] mt-1.5 leading-relaxed">
                    Membuat ruang Supabase Realtime dengan kode unik dan penyimpanan riwayat
                    nonaktif secara bawaan.
                  </p>
                  <label className="mt-3 flex items-start gap-2 text-[11px] text-[#343432]">
                    <input
                      type="checkbox"
                      checked={roomHistoryConsent}
                      onChange={(e) => setRoomHistoryConsent(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>Izinkan penyimpanan riwayat sementara jika lawan bicara setuju</span>
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCreateRoom('dual')}
                  className="w-full py-2.5 min-h-[42px] rounded-full bg-[#E5EAAE] text-[#141414] border border-[#141414]/20 text-xs font-semibold"
                >
                  Buat Ruang Realtime
                </button>
              </div>

              <form
                onSubmit={(e) => void handleJoinRoom(e)}
                className="bg-white border border-[#E7E5E0] rounded-2xl p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <Users className="w-5 h-5 text-[#141414] mb-3" aria-hidden="true" />
                  <h2 className="text-base font-semibold">Gabung dengan Kode Ruang</h2>
                  <label htmlFor={roomJoinCodeId} className="block text-xs font-medium text-[#343432] mt-2 mb-1">
                    Kode Ruang (Contoh: SNV-123)
                  </label>
                  <input
                    id={roomJoinCodeId}
                    type="text"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value)}
                    placeholder="SNV-..."
                    className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#F8F7F4] border border-[#858580] text-xs font-mono uppercase"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 min-h-[42px] rounded-full border border-[#858580] text-xs font-semibold text-[#141414] hover:bg-[#F8F7F4]"
                >
                  Gabung ke Ruang
                </button>
              </form>
            </div>
        </div>
      )}
    </div>
  );
};
