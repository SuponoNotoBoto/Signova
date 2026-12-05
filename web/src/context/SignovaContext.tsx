'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  calculateNextReview,
  classifyReviewGroup,
} from '@/algorithms/spaced-repetition';
import {
  CONTEXT_OPTIONS,
  createDefaultRecognitionGraph,
  FALLBACK_CATEGORY_TREE,
  FALLBACK_DATASET_SOURCES,
  FALLBACK_LESSONS,
  FALLBACK_VOCABULARY,
  REGION_ID_BY_NAME,
} from '@/data/fallbackData';
import { createClient } from '@/lib/supabase/client';
import type { ContextRecognitionGraph } from '@/structures/graph';
import { buildCategoryTree, type CategoryTreeNode } from '@/structures/tree';
import type {
  AiModelVersionEntry,
  AuditLogEntry,
  CoachLesson,
  ContextOption,
  ContributionItem,
  DatasetSourceEntry,
  PracticeHistoryEntry,
  QualityCheckMetric,
  SpacedRepetitionItem,
  UserProfile,
  UserRole,
  VocabularyEntry,
} from '@/types/signova';

const LOCAL_PREF_STORAGE_KEY = 'signova_local_preferences_v1';

const ANON_USER_PROFILE: UserProfile = {
  id: null,
  name: 'Pengunjung',
  email: '',
  role: 'guest',
  isAuthenticated: false,
  isGuest: false,
  purpose: 'Berkomunikasi menggunakan BISINDO',
  regionalPreference: 'Semua Wilayah',
  defaultContext: 'umum',
  speechRate: 1.0,
  autoSpeakConfirmed: false,
  saveHistoryConsent: false,
  reducedMotion: false,
  highContrastBorders: false,
  language: 'id',
};

interface SignovaContextValue {
  user: UserProfile;
  isLoadingData: boolean;
  dataError: string | null;
  authNotice: string | null;
  clearAuthNotice: () => void;

  vocabulary: VocabularyEntry[];
  categoryTree: CategoryTreeNode[];
  contexts: ContextOption[];
  recognitionGraph: ContextRecognitionGraph;
  lessons: CoachLesson[];
  datasetSources: DatasetSourceEntry[];
  aiModels: AiModelVersionEntry[];

  bookmarks: string[];
  toggleBookmark: (vocabId: string) => Promise<void>;

  reviewItems: SpacedRepetitionItem[];
  markReviewCompleted: (itemId: string) => Promise<void>;
  rescheduleReviewItem: (itemId: string, newDueLabel: string) => Promise<void>;
  practiceHistory: PracticeHistoryEntry[];
  addPracticeHistory: (entry: {
    vocabId: string;
    gloss: string;
    lessonId?: string;
    lessonTitle: string;
    note: string;
    trackingQuality: 'good' | 'poor';
  }) => Promise<void>;

  contributions: ContributionItem[];
  addContribution: (
    item: Omit<ContributionItem, 'id' | 'referenceCode' | 'submittedAt'>
  ) => Promise<{ ok: boolean; error?: string }>;
  updateContributionStatus: (
    id: string,
    status: ContributionItem['status'],
    validatorNotes: string,
    overrideTechWarning?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  resubmitContribution: (id: string, newFileName: string, note: string) => Promise<void>;
  submitVocabularyReport: (vocabularyId: string, reason: string) => Promise<{ ok: boolean; error?: string }>;

  auditLogs: AuditLogEntry[];
  addAuditLog: (action: string, target: string) => Promise<void>;

  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signUp: (params: {
    fullName: string;
    email: string;
    password: string;
    purpose: string;
    regionalPreference: string;
  }) => Promise<{ ok: boolean; needsVerification?: boolean; error?: string }>;
  continueAsGuest: () => Promise<{ ok: boolean; note?: string }>;
  signOut: () => Promise<void>;
  updateUserPreferences: (partial: Partial<UserProfile>) => Promise<void>;
  setPrototypeRolePreview: (role: UserRole) => void;
  refreshCatalog: () => Promise<void>;
}

const SignovaContext = createContext<SignovaContextValue | undefined>(undefined);

function formatWibTime(date = new Date()): string {
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function SignovaProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);

  const [user, setUser] = useState<UserProfile>(ANON_USER_PROFILE);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [vocabulary, setVocabulary] = useState<VocabularyEntry[]>(FALLBACK_VOCABULARY);
  const [categoryTree, setCategoryTree] = useState<CategoryTreeNode[]>(FALLBACK_CATEGORY_TREE);
  const [contexts, setContexts] = useState<ContextOption[]>(CONTEXT_OPTIONS);
  const [recognitionGraph, setRecognitionGraph] = useState<ContextRecognitionGraph>(() =>
    createDefaultRecognitionGraph()
  );
  const [lessons, setLessons] = useState<CoachLesson[]>(FALLBACK_LESSONS);
  const [datasetSources, setDatasetSources] =
    useState<DatasetSourceEntry[]>(FALLBACK_DATASET_SOURCES);
  const [aiModels, setAiModels] = useState<AiModelVersionEntry[]>([]);

  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [reviewItems, setReviewItems] = useState<SpacedRepetitionItem[]>([]);
  const [practiceHistory, setPracticeHistory] = useState<PracticeHistoryEntry[]>([]);
  const [contributions, setContributions] = useState<ContributionItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);

  const loadPublicCatalog = useCallback(async () => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const [
        regionsRes,
        categoriesRes,
        contextsRes,
        vocabRes,
        variantsRes,
        relationsRes,
        contextRelRes,
        lessonsRes,
        sourcesRes,
        modelsRes,
      ] = await Promise.all([
        supabase.from('regions').select('*'),
        supabase.from('categories').select('*').order('order_index', { ascending: true }),
        supabase.from('contexts').select('*').order('order_index', { ascending: true }),
        supabase.from('vocabulary').select('*'),
        supabase.from('sign_variants').select('*'),
        supabase.from('vocabulary_relations').select('*'),
        supabase.from('context_vocabulary_relations').select('*'),
        supabase.from('lessons').select('*').order('order_index', { ascending: true }),
        supabase.from('dataset_sources').select('*'),
        supabase.from('ai_model_versions').select('*').order('created_at', { ascending: false }),
      ]);

      if (vocabRes.error) {
        throw vocabRes.error;
      }

      const regionNameById = new Map<string, string>();
      for (const r of regionsRes.data ?? []) {
        regionNameById.set(r.id, r.name);
      }

      const categoryNameById = new Map<string, string>();
      for (const c of categoriesRes.data ?? []) {
        categoryNameById.set(c.id, c.name);
      }

      if (categoriesRes.data && categoriesRes.data.length > 0) {
        setCategoryTree(
          buildCategoryTree(
            categoriesRes.data.map((c) => ({
              id: c.id,
              parent_id: c.parent_id,
              name: c.name,
              description: c.description,
              order_index: c.order_index,
            }))
          )
        );
      }

      if (contextsRes.data && contextsRes.data.length > 0) {
        setContexts(
          contextsRes.data.map((ctx) => ({
            id: ctx.id,
            label: ctx.name,
            description: ctx.description,
          }))
        );
      }

      const variantsByVocab = new Map<string, VocabularyEntry['variants']>();
      for (const vr of variantsRes.data ?? []) {
        const list = variantsByVocab.get(vr.vocabulary_id) ?? [];
        list.push({
          id: vr.id,
          label: vr.label,
          region: (vr.region_id && regionNameById.get(vr.region_id)) || 'Umum (Lintas Wilayah)',
          source: vr.source_information,
          validationStatus: vr.validation_status as VocabularyEntry['variants'][number]['validationStatus'],
          durationSec: Number(vr.duration_sec),
          notes: vr.usage_notes ?? '',
          videoStoragePath: vr.video_storage_path,
        });
        variantsByVocab.set(vr.vocabulary_id, list);
      }

      const relatedByVocab = new Map<string, string[]>();
      for (const rel of relationsRes.data ?? []) {
        const list = relatedByVocab.get(rel.source_vocabulary_id) ?? [];
        list.push(rel.target_vocabulary_id);
        relatedByVocab.set(rel.source_vocabulary_id, list);
      }

      const vocabGlossById = new Map<string, string>();
      if (vocabRes.data && vocabRes.data.length > 0) {
        const mappedVocab: VocabularyEntry[] = vocabRes.data.map((v) => {
          vocabGlossById.set(v.id, v.gloss);
          const motionRaw = (v.motion_parameters ?? {}) as Record<string, string>;
          const phasesRaw = Array.isArray(v.movement_phases)
            ? (v.movement_phases as string[])
            : [];
          return {
            id: v.id,
            gloss: v.gloss,
            title: v.label,
            categoryId: v.category_id,
            categoryLabel: categoryNameById.get(v.category_id) ?? v.category_id,
            region: (v.region_id && regionNameById.get(v.region_id)) || 'Umum (Lintas Wilayah)',
            description: v.description,
            usageNotes: v.usage_notes ?? '',
            sourceAttribution: v.source_attribution,
            validationStatus: v.validation_status as VocabularyEntry['validationStatus'],
            durationSec: Number(v.duration_sec),
            movementPhases: phasesRaw,
            motionParameters: {
              handshape: motionRaw.handshape ?? '-',
              position: motionRaw.position ?? '-',
              orientation: motionRaw.orientation ?? '-',
              direction: motionRaw.direction ?? '-',
              sequence: motionRaw.sequence ?? '-',
              bodyRelative: motionRaw.bodyRelative ?? '-',
            },
            variants: variantsByVocab.get(v.id) ?? [],
            relatedIds: relatedByVocab.get(v.id) ?? [],
          };
        });
        setVocabulary(mappedVocab);
      }

      const nextGraph = createDefaultRecognitionGraph();
      for (const cr of contextRelRes.data ?? []) {
        const gloss = vocabGlossById.get(cr.vocabulary_id);
        if (gloss) {
          nextGraph.addContextAffinity(cr.context_id, gloss, Number(cr.relevance_weight));
        }
      }
      setRecognitionGraph(nextGraph);

      if (lessonsRes.data && lessonsRes.data.length > 0) {
        setLessons(
          lessonsRes.data.map((l) => ({
            id: l.id,
            title: l.title,
            category: (l.category_id && categoryNameById.get(l.category_id)) || 'Pembelajaran',
            difficulty: l.difficulty as CoachLesson['difficulty'],
            durationMinutes: l.estimated_minutes,
            objective: l.description,
            progressPercent: 0,
            vocabularyIds: Array.isArray(l.vocabulary_ids) ? (l.vocabulary_ids as string[]) : [],
            regionalNote: l.regional_note ?? '',
          }))
        );
      }

      if (sourcesRes.data && sourcesRes.data.length > 0) {
        setDatasetSources(
          sourcesRes.data.map((s) => ({
            id: s.id,
            name: s.name,
            sourceUrl: s.source_url,
            licenseInformation: s.license_information,
            regionalCoverage: s.regional_coverage,
            usageConditions: s.usage_conditions,
            verificationStatus: s.verification_status,
          }))
        );
      }

      if (modelsRes.data) {
        setAiModels(
          modelsRes.data.map((m) => ({
            id: m.id,
            version: m.version,
            isActive: m.is_active,
            modelStoragePath: m.model_storage_path,
            labelsStoragePath: m.labels_storage_path,
            supportedVocabulary: Array.isArray(m.supported_vocabulary)
              ? (m.supported_vocabulary as string[])
              : [],
            evaluationMetrics: (m.evaluation_metrics as Record<string, unknown>) ?? {},
            coverageMetadata: (m.coverage_metadata as Record<string, unknown>) ?? {},
            createdAt: m.created_at,
          }))
        );
      }
    } catch {
      setDataError(
        'Koneksi katalog Supabase sedang mengalami gangguan. Menampilkan katalog referensi lokal.'
      );
    } finally {
      setIsLoadingData(false);
    }
  }, [supabase]);

  const loadUserWorkspaceData = useCallback(
    async (authUserId: string, email: string, isAnon: boolean, vocabList: VocabularyEntry[]) => {
      try {
        const [
          profileRes,
          rolesRes,
          prefRes,
          regionsRes,
          bookmarksRes,
          attemptsRes,
          scheduleRes,
          contribRes,
          auditRes,
        ] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', authUserId).maybeSingle(),
          supabase.from('user_roles').select('role').eq('user_id', authUserId),
          supabase.from('user_preferences').select('*').eq('user_id', authUserId).maybeSingle(),
          supabase.from('regions').select('id, name'),
          supabase.from('bookmarks').select('vocabulary_id').eq('user_id', authUserId),
          supabase
            .from('practice_attempts')
            .select('*')
            .eq('user_id', authUserId)
            .order('created_at', { ascending: false })
            .limit(20),
          supabase
            .from('vocabulary_review_schedule')
            .select('*')
            .eq('user_id', authUserId)
            .order('next_review_at', { ascending: true }),
          supabase
            .from('contributions')
            .select('*')
            .order('created_at', { ascending: false }),
          supabase
            .from('audit_logs')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(40),
        ]);

        const rolePriority: UserRole[] = [
          'admin',
          'validator',
          'officer',
          'contributor',
          'user',
          'guest',
        ];
        const fetchedRoles = (rolesRes.data ?? []).map((r) => r.role as UserRole);
        const primaryRole =
          rolePriority.find((rp) => fetchedRoles.includes(rp)) ??
          (isAnon ? 'guest' : 'user');

        const regionNameById = new Map<string, string>();
        for (const r of regionsRes.data ?? []) {
          regionNameById.set(r.id, r.name);
        }

        const accPref = (prefRes.data?.accessibility_preferences ?? {}) as Record<
          string,
          boolean | string
        >;
        const commPref = (prefRes.data?.communication_preferences ?? {}) as Record<
          string,
          number | boolean
        >;

        setUser({
          id: authUserId,
          name: profileRes.data?.full_name || (isAnon ? 'Pengguna Tamu' : 'Pengguna Signova'),
          email: email || '',
          role: primaryRole,
          isAuthenticated: true,
          isGuest: isAnon || Boolean(profileRes.data?.is_guest),
          purpose: profileRes.data?.purpose || 'Berkomunikasi menggunakan BISINDO',
          regionalPreference:
            (prefRes.data?.preferred_region_id &&
              regionNameById.get(prefRes.data.preferred_region_id)) ||
            'Semua Wilayah',
          defaultContext: prefRes.data?.default_context_id || 'umum',
          speechRate: Number(commPref.speechRate ?? 1.0),
          autoSpeakConfirmed: Boolean(commPref.autoSpeakConfirmed ?? false),
          saveHistoryConsent: Boolean(commPref.saveHistoryConsent ?? false),
          reducedMotion: Boolean(accPref.reducedMotion ?? false),
          highContrastBorders: Boolean(accPref.highContrastBorders ?? false),
          language: accPref.language === 'en' ? 'en' : 'id',
        });

        setBookmarks((bookmarksRes.data ?? []).map((b) => b.vocabulary_id));

        const vocabById = new Map(vocabList.map((v) => [v.id, v]));
        setPracticeHistory(
          (attemptsRes.data ?? []).map((a) => ({
            id: a.id,
            date: formatWibTime(new Date(a.created_at)),
            gloss: vocabById.get(a.vocabulary_id)?.gloss ?? a.vocabulary_id,
            lessonTitle: a.lesson_id ?? 'Latihan Mandiri',
            note: a.feedback_summary,
            trackingQuality: a.tracking_quality === 'poor' ? 'poor' : 'good',
          }))
        );

        setReviewItems(
          (scheduleRes.data ?? []).map((s) => {
            const group = classifyReviewGroup({
              nextReviewAt: s.next_review_at,
              lastReviewAt: s.last_review_at,
              completedReviews: s.completed_reviews,
            });
            return {
              id: s.id,
              vocabId: s.vocabulary_id,
              gloss: vocabById.get(s.vocabulary_id)?.gloss ?? s.vocabulary_id,
              group,
              dueDateLabel: formatWibTime(new Date(s.next_review_at)),
              intervalDays: s.review_interval_days,
              easeFactor: Number(s.ease_factor),
              reason: s.recommendation_reason ?? 'Dijadwalkan berdasarkan riwayat latihan.',
              lastFeedbackSummary: s.last_feedback_summary ?? '-',
            };
          })
        );

        if (contribRes.data) {
          setContributions(
            contribRes.data.map((c) => ({
              id: c.id,
              referenceCode: c.reference_code,
              type: c.contribution_type as ContributionItem['type'],
              gloss: c.vocabulary_label,
              category: c.category_id ?? 'Umum',
              region: (c.region_id && regionNameById.get(c.region_id)) || 'Umum (Lintas Wilayah)',
              contributorName: c.contributor_name,
              sourceInfo: c.source_information,
              description: c.description,
              usageNotes: c.usage_notes ?? '',
              fileName: c.file_name,
              fileSize: c.file_size_label ?? '-',
              submittedAt: formatWibTime(new Date(c.created_at)),
              status: c.status as ContributionItem['status'],
              overallTechnicalStatus:
                c.overall_technical_status as ContributionItem['overallTechnicalStatus'],
              publishConsent: true,
              trainingDatasetConsent: false,
              validatorNotes: c.validator_notes ?? undefined,
              qualityMetrics: [],
              revisionHistory: Array.isArray(c.revision_history)
                ? (c.revision_history as ContributionItem['revisionHistory'])
                : [],
            }))
          );
        }

        if (auditRes.data) {
          setAuditLogs(
            auditRes.data.map((log) => ({
              id: log.id,
              timestamp: formatWibTime(new Date(log.created_at)),
              actor: log.actor_name,
              role: log.actor_role,
              action: log.action,
              target: log.target,
            }))
          );
        }
      } catch {
        // Keep current session safely without crashing UI
      }
    },
    [supabase]
  );

  useEffect(() => {
    let cancelled = false;
    const hydrateLocalAndCatalog = async () => {
      await Promise.resolve();
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem(LOCAL_PREF_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<UserProfile>;
          setUser((prev) => ({
            ...prev,
            reducedMotion: Boolean(parsed.reducedMotion),
            highContrastBorders: Boolean(parsed.highContrastBorders),
            language: parsed.language === 'en' ? 'en' : prev.language,
            defaultContext: parsed.defaultContext || prev.defaultContext,
            speechRate: parsed.speechRate ?? prev.speechRate,
          }));
        }
      } catch {
        // Ignore storage error
      }
      await loadPublicCatalog();
    };
    void hydrateLocalAndCatalog();
    return () => {
      cancelled = true;
    };
  }, [loadPublicCatalog]);

  useEffect(() => {
    let active = true;
    const syncAuth = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!active) return;
      if (authUser) {
        await loadUserWorkspaceData(
          authUser.id,
          authUser.email ?? '',
          Boolean(authUser.is_anonymous),
          vocabulary
        );
      }
    };
    void syncAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        void loadUserWorkspaceData(
          session.user.id,
          session.user.email ?? '',
          Boolean(session.user.is_anonymous),
          vocabulary
        );
      } else {
        setUser((prev) => ({
          ...ANON_USER_PROFILE,
          reducedMotion: prev.reducedMotion,
          highContrastBorders: prev.highContrastBorders,
          language: prev.language,
        }));
        setBookmarks([]);
        setPracticeHistory([]);
        setReviewItems([]);
        setContributions([]);
        setAuditLogs([]);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadUserWorkspaceData, supabase, vocabulary]);

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (data.user) {
      await loadUserWorkspaceData(
        data.user.id,
        data.user.email ?? email,
        Boolean(data.user.is_anonymous),
        vocabulary
      );
    }
    return { ok: true };
  };

  const signUp = async ({
    fullName,
    email,
    password,
    purpose,
    regionalPreference,
  }: {
    fullName: string;
    email: string;
    password: string;
    purpose: string;
    regionalPreference: string;
  }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          purpose,
          preferred_region: regionalPreference,
        },
      },
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (data.user && !data.session) {
      return {
        ok: true,
        needsVerification: true,
      };
    }
    if (data.user && data.session) {
      const regionId = REGION_ID_BY_NAME[regionalPreference] ?? null;
      await supabase
        .from('profiles')
        .update({ full_name: fullName, purpose })
        .eq('id', data.user.id);
      await supabase
        .from('user_preferences')
        .update({ preferred_region_id: regionId })
        .eq('user_id', data.user.id);
      await loadUserWorkspaceData(data.user.id, email, false, vocabulary);
    }
    return { ok: true, needsVerification: false };
  };

  const continueAsGuest = async () => {
    if (process.env.NEXT_PUBLIC_ENABLE_ANONYMOUS_AUTH === 'true') {
      try {
        const { data, error } = await supabase.auth.signInAnonymously();
        if (!error && data.user) {
          await loadUserWorkspaceData(data.user.id, '', true, vocabulary);
          return { ok: true };
        }
      } catch {
        // Fall back to explicit local guest mode when anonymous auth is disabled on the project
      }
    }
    setUser((prev) => ({
      ...prev,
      id: null,
      name: 'Pengguna Tamu',
      role: 'guest',
      isAuthenticated: false,
      isGuest: true,
    }));
    const note =
      'Masuk sebagai Tamu lokal. Untuk ruang percakapan lintas perangkat, aktifkan Anonymous Sign-In di Supabase Auth atau masuk dengan akun.';
    setAuthNotice(note);
    return { ok: true, note };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser((prev) => ({
      ...ANON_USER_PROFILE,
      reducedMotion: prev.reducedMotion,
      highContrastBorders: prev.highContrastBorders,
      language: prev.language,
    }));
  };

  const updateUserPreferences = async (partial: Partial<UserProfile>) => {
    const next = { ...user, ...partial };
    setUser(next);
    try {
      window.localStorage.setItem(
        LOCAL_PREF_STORAGE_KEY,
        JSON.stringify({
          reducedMotion: next.reducedMotion,
          highContrastBorders: next.highContrastBorders,
          language: next.language,
          defaultContext: next.defaultContext,
          speechRate: next.speechRate,
        })
      );
    } catch {
      // Ignore storage error
    }

    if (next.id) {
      const regionId =
        next.regionalPreference === 'Semua Wilayah'
          ? null
          : REGION_ID_BY_NAME[next.regionalPreference] ?? null;
      await Promise.all([
        supabase
          .from('profiles')
          .update({ full_name: next.name, purpose: next.purpose, updated_at: new Date().toISOString() })
          .eq('id', next.id),
        supabase
          .from('user_preferences')
          .update({
            default_context_id: next.defaultContext,
            preferred_region_id: regionId,
            accessibility_preferences: {
              reducedMotion: next.reducedMotion,
              highContrastBorders: next.highContrastBorders,
              language: next.language,
            },
            communication_preferences: {
              speechRate: next.speechRate,
              autoSpeakConfirmed: next.autoSpeakConfirmed,
              saveHistoryConsent: next.saveHistoryConsent,
            },
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', next.id),
      ]);
    }
  };

  const toggleBookmark = async (vocabId: string) => {
    const exists = bookmarks.includes(vocabId);
    const next = exists ? bookmarks.filter((id) => id !== vocabId) : [...bookmarks, vocabId];
    setBookmarks(next);

    if (user.id) {
      if (exists) {
        await supabase
          .from('bookmarks')
          .delete()
          .eq('user_id', user.id)
          .eq('vocabulary_id', vocabId);
      } else {
        await supabase
          .from('bookmarks')
          .insert({ user_id: user.id, vocabulary_id: vocabId });
      }
    }
  };

  const addPracticeHistory = async (entry: {
    vocabId: string;
    gloss: string;
    lessonId?: string;
    lessonTitle: string;
    note: string;
    trackingQuality: 'good' | 'poor';
  }) => {
    const localEntry: PracticeHistoryEntry = {
      id: `ph-${Date.now()}`,
      date: formatWibTime(new Date()),
      gloss: entry.gloss,
      lessonTitle: entry.lessonTitle,
      note: entry.note,
      trackingQuality: entry.trackingQuality,
    };
    setPracticeHistory((prev) => [localEntry, ...prev]);

    if (user.id) {
      await supabase.from('practice_attempts').insert({
        user_id: user.id,
        lesson_id: entry.lessonId ?? null,
        vocabulary_id: entry.vocabId,
        tracking_quality: entry.trackingQuality,
        target_recognized: entry.trackingQuality === 'good',
        feedback_summary: entry.note,
      });

      const existing = reviewItems.find((r) => r.vocabId === entry.vocabId);
      const calc = calculateNextReview(
        existing?.intervalDays ?? 1,
        existing?.easeFactor ?? 2.5,
        existing ? 1 : 0,
        entry.trackingQuality === 'poor' ? 'tracking_poor' : 'completed'
      );
      const nextDate = new Date(Date.now() + calc.nextIntervalDays * 86_400_000).toISOString();

      await supabase.from('vocabulary_review_schedule').upsert(
        {
          user_id: user.id,
          vocabulary_id: entry.vocabId,
          review_interval_days: calc.nextIntervalDays,
          ease_factor: calc.nextEaseFactor,
          next_review_at: nextDate,
          last_review_at: new Date().toISOString(),
          completed_reviews: calc.nextCompletedReviews,
          recommendation_reason: 'Diperbarui dari sesi latihan Signova Coach.',
          last_feedback_summary: entry.note,
        },
        { onConflict: 'user_id,vocabulary_id' }
      );
    }
  };

  const markReviewCompleted = async (itemId: string) => {
    const target = reviewItems.find((i) => i.id === itemId);
    if (!target) return;
    const calc = calculateNextReview(target.intervalDays, target.easeFactor, 1, 'completed');
    const nextDate = new Date(Date.now() + calc.nextIntervalDays * 86_400_000).toISOString();

    setReviewItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              group: 'history',
              dueDateLabel: 'Selesai hari ini',
              intervalDays: calc.nextIntervalDays,
              easeFactor: calc.nextEaseFactor,
              lastFeedbackSummary: 'Pengulangan selesai melalui sesi latihan terarah.',
            }
          : item
      )
    );

    if (user.id) {
      await supabase
        .from('vocabulary_review_schedule')
        .update({
          review_interval_days: calc.nextIntervalDays,
          ease_factor: calc.nextEaseFactor,
          next_review_at: nextDate,
          last_review_at: new Date().toISOString(),
          completed_reviews: calc.nextCompletedReviews,
          last_feedback_summary: 'Pengulangan selesai melalui sesi latihan terarah.',
        })
        .eq('id', itemId)
        .eq('user_id', user.id);
    }
  };

  const rescheduleReviewItem = async (itemId: string, newDueLabel: string) => {
    setReviewItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, group: 'upcoming', dueDateLabel: newDueLabel } : item
      )
    );
    if (user.id) {
      const nextDate = new Date(Date.now() + 2 * 86_400_000).toISOString();
      await supabase
        .from('vocabulary_review_schedule')
        .update({ next_review_at: nextDate })
        .eq('id', itemId)
        .eq('user_id', user.id);
    }
  };

  const addAuditLog = async (action: string, target: string) => {
    const entry: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: formatWibTime(new Date()),
      actor: user.isAuthenticated ? user.name : 'Pengguna Tamu',
      role: user.role,
      action,
      target,
    };
    setAuditLogs((prev) => [entry, ...prev]);

    if (user.id) {
      await supabase.from('audit_logs').insert({
        actor_id: user.id,
        actor_name: user.name,
        actor_role: user.role,
        action,
        target,
      });
    }
  };

  const addContribution = async (
    item: Omit<ContributionItem, 'id' | 'referenceCode' | 'submittedAt'>
  ) => {
    const refCode = `CTR-${new Date().getFullYear()}-${String(contributions.length + 1).padStart(3, '0')}`;
    const localItem: ContributionItem = {
      ...item,
      id: `local-${Date.now()}`,
      referenceCode: refCode,
      submittedAt: formatWibTime(new Date()),
    };

    if (!user.id) {
      return {
        ok: false,
        error: 'Silakan masuk dengan akun terdaftar terlebih dahulu untuk mengirimkan kontribusi ke Supabase.',
      };
    }

    const regionId = REGION_ID_BY_NAME[item.region] ?? null;
    const { data: inserted, error } = await supabase
      .from('contributions')
      .insert({
        reference_code: refCode,
        contributor_id: user.id,
        contributor_name: item.contributorName,
        contribution_type: item.type,
        vocabulary_label: item.gloss,
        region_id: regionId,
        source_information: item.sourceInfo,
        file_name: item.fileName,
        file_size_label: item.fileSize,
        description: item.description,
        usage_notes: item.usageNotes,
        status: item.status,
        overall_technical_status: item.overallTechnicalStatus,
        revision_history: item.revisionHistory,
      })
      .select()
      .single();

    if (error || !inserted) {
      return { ok: false, error: error?.message ?? 'Gagal menyimpan kontribusi.' };
    }

    if (item.publishConsent) {
      const { data: pubConsent } = await supabase
        .from('consent_records')
        .insert({ user_id: user.id, consent_type: 'publication', policy_version: '1.2' })
        .select('id')
        .single();
      if (pubConsent) {
        await supabase
          .from('contribution_consents')
          .insert({ contribution_id: inserted.id, consent_id: pubConsent.id });
      }
    }

    if (item.trainingDatasetConsent) {
      const { data: trainConsent } = await supabase
        .from('consent_records')
        .insert({ user_id: user.id, consent_type: 'training', policy_version: '1.2' })
        .select('id')
        .single();
      if (trainConsent) {
        await supabase
          .from('contribution_consents')
          .insert({ contribution_id: inserted.id, consent_id: trainConsent.id });
      }
    }

    const checksPayload = item.qualityMetrics.map((m) => ({
      id: m.id,
      label: m.label,
      status: m.status,
      measuredValue: m.measuredValue,
    }));

    const { data: reportRow } = await supabase
      .from('contribution_quality_reports')
      .insert({
        contribution_id: inserted.id,
        overall_status: item.overallTechnicalStatus,
        checks: checksPayload,
      })
      .select('id')
      .single();

    if (reportRow && item.qualityMetrics.length > 0) {
      await supabase.from('contribution_quality_checks').insert(
        item.qualityMetrics.map((m: QualityCheckMetric) => ({
          quality_report_id: reportRow.id,
          check_type: m.label,
          measured_value: m.measuredValue,
          status: m.status,
          warning_message: m.warningText ?? null,
        }))
      );
    }

    setContributions((prev) => [{ ...localItem, id: inserted.id }, ...prev]);
    await addAuditLog('Mengajukan kontribusi referensi baru', `${refCode} (${item.gloss})`);
    return { ok: true };
  };

  const updateContributionStatus = async (
    id: string,
    status: ContributionItem['status'],
    validatorNotes: string,
    overrideTechWarning = false
  ) => {
    if (!user.id || (user.role !== 'validator' && user.role !== 'admin')) {
      return { ok: false, error: 'Hanya Validator Bahasa atau Administrator yang dapat memvalidasi.' };
    }

    const targetItem = contributions.find((c) => c.id === id);
    const nextHistory = [
      ...(targetItem?.revisionHistory ?? []),
      {
        date: formatWibTime(new Date()),
        actor: `Validator (${user.name})`,
        note: `${status}: ${validatorNotes}`,
      },
    ];

    const { error } = await supabase
      .from('contributions')
      .update({
        status,
        validator_notes: validatorNotes,
        revision_history: nextHistory,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) {
      return { ok: false, error: error.message };
    }

    if (status === 'Disetujui' || status === 'Perlu Revisi' || status === 'Ditolak') {
      await supabase.from('validation_records').insert({
        contribution_id: id,
        validator_id: user.id,
        decision: status,
        override_technical_warning: overrideTechWarning,
        notes: validatorNotes,
      });
    }

    setContributions((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status, validatorNotes, revisionHistory: nextHistory }
          : c
      )
    );
    await addAuditLog(`Memperbarui status validasi menjadi "${status}"`, targetItem?.referenceCode ?? id);
    return { ok: true };
  };

  const resubmitContribution = async (id: string, newFileName: string, note: string) => {
    const targetItem = contributions.find((c) => c.id === id);
    const nextHistory = [
      ...(targetItem?.revisionHistory ?? []),
      {
        date: formatWibTime(new Date()),
        actor: user.name,
        note: `Mengunggah revisi (${newFileName}): ${note}`,
      },
    ];

    setContributions((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              fileName: newFileName,
              status: 'Menunggu Tinjauan',
              overallTechnicalStatus: 'Lolos Pemeriksaan Teknis',
              revisionHistory: nextHistory,
            }
          : c
      )
    );

    if (user.id) {
      await supabase
        .from('contributions')
        .update({
          file_name: newFileName,
          status: 'Menunggu Tinjauan',
          revision_history: nextHistory,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);
      await addAuditLog('Mengirimkan ulang revisi video kontribusi', targetItem?.referenceCode ?? id);
    }
  };

  const submitVocabularyReport = async (vocabularyId: string, reason: string) => {
    const trimmed = reason.trim();
    if (!trimmed) return { ok: false, error: 'Alasan laporan wajib diisi.' };
    const { error } = await supabase.from('user_reports').insert({
      reporter_id: user.id ?? null,
      vocabulary_id: vocabularyId,
      reason: trimmed,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  };

  const setPrototypeRolePreview = (role: UserRole) => {
    if (process.env.NEXT_PUBLIC_ENABLE_PROTOTYPE_CONTROLS !== 'true') return;
    setUser((prev) => ({
      ...prev,
      role,
      isGuest: role === 'guest',
    }));
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = user.language;
    }
  }, [user.language]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.(
        '.signova-btn-luminous, .signova-btn-luminous-light'
      ) as HTMLElement | null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      target.style.setProperty('--mx', `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
      target.style.setProperty('--my', `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerover', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerover', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
    };
  }, []);

  return (
    <SignovaContext.Provider
      value={{
        user,
        isLoadingData,
        dataError,
        authNotice,
        clearAuthNotice,
        vocabulary,
        categoryTree,
        contexts,
        recognitionGraph,
        lessons,
        datasetSources,
        aiModels,
        bookmarks,
        toggleBookmark,
        reviewItems,
        markReviewCompleted,
        rescheduleReviewItem,
        practiceHistory,
        addPracticeHistory,
        contributions,
        addContribution,
        updateContributionStatus,
        resubmitContribution,
        submitVocabularyReport,
        auditLogs,
        addAuditLog,
        signIn,
        signUp,
        continueAsGuest,
        signOut,
        updateUserPreferences,
        setPrototypeRolePreview,
        refreshCatalog: loadPublicCatalog,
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
