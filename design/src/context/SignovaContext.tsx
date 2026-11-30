import React, { createContext, useContext, useState } from 'react';
import {
  COACH_LESSONS,
  CoachLesson,
  ContributionItem,
  INITIAL_CONTRIBUTIONS,
  INITIAL_REVIEW_ITEMS,
  SpacedRepetitionItem,
  UserRole,
  VOCABULARY_ENTRIES,
  VocabularyEntry,
} from '../data/signovaData';

export type TopLevelView =
  | 'landing'
  | 'auth'
  | 'app'
  | 'help'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'ai-limitations';

export type AuthStep =
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'onboarding';

export type AppModule =
  | 'dashboard'
  | 'communicate'
  | 'coach'
  | 'lens'
  | 'community'
  | 'validator'
  | 'admin'
  | 'settings';

export interface UserProfile {
  name: string;
  email: string;
  role: UserRole;
  isGuest: boolean;
  purpose: string;
  regionalPreference: string;
  defaultContext: string;
  speechRate: number;
  autoSpeakConfirmed: boolean;
  saveHistoryConsent: boolean;
  reducedMotion: boolean;
  highContrastBorders: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
}

interface SignovaContextValue {
  view: TopLevelView;
  setView: (v: TopLevelView) => void;
  authStep: AuthStep;
  setAuthStep: (s: AuthStep) => void;
  activeModule: AppModule;
  setActiveModule: (m: AppModule) => void;

  // Sub-navigation states across modules
  communicateTab: 'translator' | 'modes' | 'room';
  setCommunicateTab: (t: 'translator' | 'modes' | 'room') => void;
  roomInitialMode: 'hub' | 'create' | 'join' | 'single' | 'dual';
  setRoomInitialMode: (m: 'hub' | 'create' | 'join' | 'single' | 'dual') => void;

  lensTab: 'dictionary' | 'visual-search' | 'detail' | 'compare';
  setLensTab: (t: 'dictionary' | 'visual-search' | 'detail' | 'compare') => void;
  selectedVocabId: string;
  setSelectedVocabId: (id: string) => void;
  compareVocabIds: [string, string];
  setCompareVocabIds: (ids: [string, string]) => void;

  coachTab: 'overview' | 'lesson' | 'practice' | 'adaptive';
  setCoachTab: (t: 'overview' | 'lesson' | 'practice' | 'adaptive') => void;
  selectedLessonId: string;
  setSelectedLessonId: (id: string) => void;
  practiceVocabId: string;
  setPracticeVocabId: (id: string) => void;

  user: UserProfile;
  updateUser: (partial: Partial<UserProfile>) => void;
  loginAsGuest: () => void;
  logout: () => void;

  vocabulary: VocabularyEntry[];
  bookmarks: string[];
  toggleBookmark: (vocabId: string) => void;

  lessons: CoachLesson[];
  reviewItems: SpacedRepetitionItem[];
  markReviewCompleted: (itemId: string) => void;
  rescheduleReviewItem: (itemId: string, newDueLabel: string) => void;
  practiceHistory: Array<{ id: string; date: string; gloss: string; lessonTitle: string; note: string }>;
  addPracticeHistory: (entry: { gloss: string; lessonTitle: string; note: string }) => void;

  contributions: ContributionItem[];
  addContribution: (item: ContributionItem) => void;
  updateContributionStatus: (
    id: string,
    status: ContributionItem['status'],
    validatorNotes: string,
    actorName?: string
  ) => void;
  resubmitContribution: (id: string, newFileName: string, note: string) => void;

  auditLogs: AuditLogEntry[];
  addAuditLog: (action: string, target: string) => void;

  // Convenience cross-module helpers
  openAppModule: (mod: AppModule) => void;
  openVocabDetail: (vocabId: string) => void;
  startPracticeForVocab: (vocabId: string) => void;
}

const DEFAULT_USER: UserProfile = {
  name: 'Raka Pratama',
  email: 'raka.pratama@contoh.id',
  role: 'user',
  isGuest: false,
  purpose: 'Berkomunikasi menggunakan BISINDO',
  regionalPreference: 'Semua Wilayah',
  defaultContext: 'umum',
  speechRate: 1.0,
  autoSpeakConfirmed: false,
  saveHistoryConsent: false,
  reducedMotion: false,
  highContrastBorders: false,
};

const SignovaContext = createContext<SignovaContextValue | undefined>(undefined);

export function SignovaProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<TopLevelView>('landing');
  const [authStep, setAuthStep] = useState<AuthStep>('login');
  const [activeModule, setActiveModule] = useState<AppModule>('communicate');

  const [communicateTab, setCommunicateTab] = useState<'translator' | 'modes' | 'room'>('translator');
  const [roomInitialMode, setRoomInitialMode] = useState<'hub' | 'create' | 'join' | 'single' | 'dual'>('hub');

  const [lensTab, setLensTab] = useState<'dictionary' | 'visual-search' | 'detail' | 'compare'>('dictionary');
  const [selectedVocabId, setSelectedVocabId] = useState<string>('voc-terima-kasih');
  const [compareVocabIds, setCompareVocabIds] = useState<[string, string]>(['voc-terima-kasih', 'voc-belajar']);

  const [coachTab, setCoachTab] = useState<'overview' | 'lesson' | 'practice' | 'adaptive'>('overview');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('les-sapaan-dasar');
  const [practiceVocabId, setPracticeVocabId] = useState<string>('voc-terima-kasih');

  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [vocabulary] = useState<VocabularyEntry[]>(VOCABULARY_ENTRIES);
  const [bookmarks, setBookmarks] = useState<string[]>(['voc-terima-kasih', 'voc-belajar', 'voc-bantuan']);
  const [lessons] = useState<CoachLesson[]>(COACH_LESSONS);
  const [reviewItems, setReviewItems] = useState<SpacedRepetitionItem[]>(INITIAL_REVIEW_ITEMS);
  const [practiceHistory, setPracticeHistory] = useState<
    Array<{ id: string; date: string; gloss: string; lessonTitle: string; note: string }>
  >([
    {
      id: 'ph-1',
      date: 'Hari ini, 09:15',
      gloss: 'TERIMA KASIH',
      lessonTitle: 'Sapaan & Kesantunan Sehari-hari',
      note: 'Arah bukaan telapak tangan dari dagu sudah konsisten dengan video referensi.',
    },
    {
      id: 'ph-2',
      date: 'Kemarin, 19:40',
      gloss: 'BELAJAR',
      lessonTitle: 'Menyatakan Keinginan & Aktivitas Belajar',
      note: 'Perlu memperhatikan orientasi telapak tangan dominan saat bergerak ke atas.',
    },
  ]);

  const [contributions, setContributions] = useState<ContributionItem[]>(INITIAL_CONTRIBUTIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: 'LOG-104',
      timestamp: '12 Mei 2025, 14:20 WIB',
      actor: 'Raka Pratama',
      role: 'Kontributor',
      action: 'Mengajukan variasi isyarat baru',
      target: 'CTR-2025-014 (TERIMA KASIH — Sulawesi Selatan)',
    },
    {
      id: 'LOG-103',
      timestamp: '10 Mei 2025, 16:10 WIB',
      actor: 'Sinta W.',
      role: 'Validator Bahasa',
      action: 'Meminta revisi pencahayaan video',
      target: 'CTR-2025-011 (APOTEK)',
    },
    {
      id: 'LOG-102',
      timestamp: '04 Mei 2025, 13:30 WIB',
      actor: 'Bimo A.',
      role: 'Validator Bahasa',
      action: 'Menyetujui referensi kamus terverifikasi',
      target: 'CTR-2025-006 (STASIUN)',
    },
  ]);

  const addAuditLog = (action: string, target: string) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setAuditLogs((prev) => [
      {
        id: `LOG-${105 + prev.length}`,
        timestamp: `Hari ini, ${timeStr} WIB`,
        actor: user.isGuest ? 'Tamu' : user.name,
        role: user.role,
        action,
        target,
      },
      ...prev,
    ]);
  };

  const updateUser = (partial: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...partial }));
  };

  const loginAsGuest = () => {
    setUser((prev) => ({
      ...prev,
      name: 'Pengguna Tamu',
      role: 'guest',
      isGuest: true,
    }));
    setActiveModule('communicate');
    setView('app');
  };

  const logout = () => {
    setUser(DEFAULT_USER);
    setView('landing');
  };

  const toggleBookmark = (vocabId: string) => {
    setBookmarks((prev) =>
      prev.includes(vocabId) ? prev.filter((id) => id !== vocabId) : [...prev, vocabId]
    );
  };

  const markReviewCompleted = (itemId: string) => {
    setReviewItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              group: 'history',
              dueDateLabel: 'Selesai hari ini',
              intervalDays: item.intervalDays * 2,
              lastFeedbackSummary: 'Pengulangan selesai melalui sesi latihan terarah.',
            }
          : item
      )
    );
  };

  const rescheduleReviewItem = (itemId: string, newDueLabel: string) => {
    setReviewItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              group: 'upcoming',
              dueDateLabel: newDueLabel,
            }
          : item
      )
    );
  };

  const addPracticeHistory = (entry: { gloss: string; lessonTitle: string; note: string }) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setPracticeHistory((prev) => [
      {
        id: `ph-${Date.now()}`,
        date: `Hari ini, ${timeStr}`,
        ...entry,
      },
      ...prev,
    ]);
  };

  const addContribution = (item: ContributionItem) => {
    setContributions((prev) => [item, ...prev]);
    addAuditLog('Mengajukan kontribusi referensi baru', `${item.id} (${item.gloss})`);
  };

  const updateContributionStatus = (
    id: string,
    status: ContributionItem['status'],
    validatorNotes: string,
    actorName = 'Validator Bahasa'
  ) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setContributions((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status,
              validatorNotes,
              revisionHistory: [
                ...c.revisionHistory,
                {
                  date: `Hari ini, ${timeStr}`,
                  actor: actorName,
                  note: `${status}: ${validatorNotes}`,
                },
              ],
            }
          : c
      )
    );
    addAuditLog(`Memperbarui status validasi menjadi "${status}"`, id);
  };

  const resubmitContribution = (id: string, newFileName: string, note: string) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setContributions((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              fileName: newFileName,
              status: 'Menunggu Tinjauan',
              overallTechnicalStatus: 'Lolos Pemeriksaan Teknis',
              revisionHistory: [
                ...c.revisionHistory,
                {
                  date: `Hari ini, ${timeStr}`,
                  actor: user.name,
                  note: `Mengunggah revisi (${newFileName}): ${note}`,
                },
              ],
            }
          : c
      )
    );
    addAuditLog('Mengirimkan ulang revisi video kontribusi', id);
  };

  const openAppModule = (mod: AppModule) => {
    setActiveModule(mod);
    setView('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openVocabDetail = (vocabId: string) => {
    setSelectedVocabId(vocabId);
    setLensTab('detail');
    setActiveModule('lens');
    setView('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startPracticeForVocab = (vocabId: string) => {
    setPracticeVocabId(vocabId);
    setCoachTab('practice');
    setActiveModule('coach');
    setView('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <SignovaContext.Provider
      value={{
        view,
        setView,
        authStep,
        setAuthStep,
        activeModule,
        setActiveModule,
        communicateTab,
        setCommunicateTab,
        roomInitialMode,
        setRoomInitialMode,
        lensTab,
        setLensTab,
        selectedVocabId,
        setSelectedVocabId,
        compareVocabIds,
        setCompareVocabIds,
        coachTab,
        setCoachTab,
        selectedLessonId,
        setSelectedLessonId,
        practiceVocabId,
        setPracticeVocabId,
        user,
        updateUser,
        loginAsGuest,
        logout,
        vocabulary,
        bookmarks,
        toggleBookmark,
        lessons,
        reviewItems,
        markReviewCompleted,
        rescheduleReviewItem,
        practiceHistory,
        addPracticeHistory,
        contributions,
        addContribution,
        updateContributionStatus,
        resubmitContribution,
        auditLogs,
        addAuditLog,
        openAppModule,
        openVocabDetail,
        startPracticeForVocab,
      }}
    >
      {children}
    </SignovaContext.Provider>
  );
}

export function useSignova() {
  const ctx = useContext(SignovaContext);
  if (!ctx) throw new Error('useSignova harus digunakan di dalam SignovaProvider');
  return ctx;
}
