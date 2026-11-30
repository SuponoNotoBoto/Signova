import { createClient } from '@/lib/supabase/client';
import type {
  AiModelVersionItem,
  CoachLesson,
  ContextOption,
  ContributionItem,
  DatasetSourceItem,
  QualityCheckMetric,
  SignVariant,
  UserRole,
  VocabularyEntry,
} from '@/data/signovaCatalog';
import type { ReviewScheduleRecord } from '@/algorithms/spaced-repetition';
import type { CategoryTreeNode } from '@/structures/tree';
import { buildCategoryTree } from '@/structures/tree';

export interface LoadedCatalogData {
  regions: Array<{ id: string; name: string; province: string | null }>;
  categoriesTree: CategoryTreeNode[];
  contexts: ContextOption[];
  vocabulary: VocabularyEntry[];
  lessons: CoachLesson[];
  datasetSources: DatasetSourceItem[];
  aiModels: AiModelVersionItem[];
  activeModelStatus: { status: string; note: string };
}

export interface PracticeAttemptRecord {
  id: string;
  date: string;
  gloss: string;
  lessonTitle: string;
  note: string;
  trackingQuality: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
}

export async function fetchPublicCatalog(): Promise<LoadedCatalogData> {
  const supabase = createClient();

  const [
    regionsRes,
    categoriesRes,
    contextsRes,
    vocabRes,
    variantsRes,
    relationsRes,
    lessonsRes,
    sourcesRes,
    modelsRes,
    settingsRes,
  ] = await Promise.all([
    supabase.from('regions').select('*').order('name'),
    supabase.from('categories').select('*').order('order_index'),
    supabase.from('contexts').select('*').order('order_index'),
    supabase.from('vocabulary').select('*').order('label'),
    supabase.from('sign_variants').select('*').order('created_at'),
    supabase.from('vocabulary_relations').select('*'),
    supabase.from('lessons').select('*').order('order_index'),
    supabase.from('dataset_sources').select('*').order('name'),
    supabase.from('ai_model_versions').select('*').order('created_at', { ascending: false }),
    supabase.from('application_settings').select('*').eq('key', 'active_model_status').maybeSingle(),
  ]);

  if (vocabRes.error) {
    throw new Error(`Gagal memuat kamus dari Supabase: ${vocabRes.error.message}`);
  }

  const regionNameById = new Map<string, string>();
  for (const r of regionsRes.data ?? []) {
    regionNameById.set(r.id, r.name);
  }

  const categoryNameById = new Map<string, string>();
  for (const c of categoriesRes.data ?? []) {
    categoryNameById.set(c.id, c.name);
  }

  const variantsByVocab = new Map<string, SignVariant[]>();
  for (const v of variantsRes.data ?? []) {
    const list = variantsByVocab.get(v.vocabulary_id) ?? [];
    list.push({
      id: v.id,
      label: v.label,
      region: (v.region_id && regionNameById.get(v.region_id)) || 'Umum (Lintas Wilayah)',
      regionId: v.region_id,
      source: v.source_information,
      validationStatus:
        v.validation_status === 'Menunggu Validasi' || v.validation_status === 'Referensi Komunitas'
          ? v.validation_status
          : 'Terverifikasi Manusia',
      durationSec: Number(v.duration_sec) || 2.0,
      notes: v.usage_notes ?? '',
      videoStoragePath: v.video_storage_path,
    });
    variantsByVocab.set(v.vocabulary_id, list);
  }

  const relatedByVocab = new Map<string, string[]>();
  for (const rel of relationsRes.data ?? []) {
    const list = relatedByVocab.get(rel.source_vocabulary_id) ?? [];
    list.push(rel.target_vocabulary_id);
    relatedByVocab.set(rel.source_vocabulary_id, list);
  }

  const vocabulary: VocabularyEntry[] = (vocabRes.data ?? []).map((row) => {
    const phases = Array.isArray(row.movement_phases)
      ? row.movement_phases.map((p) => String(p))
      : ['Posisi awal netral', 'Gerakan inti isyarat', 'Posisi akhir'];
    const params =
      row.motion_parameters && typeof row.motion_parameters === 'object' && !Array.isArray(row.motion_parameters)
        ? (row.motion_parameters as Record<string, unknown>)
        : {};

    return {
      id: row.id,
      gloss: row.gloss,
      title: row.label,
      categoryId: row.category_id,
      categoryLabel: categoryNameById.get(row.category_id) ?? row.category_id,
      region: (row.region_id && regionNameById.get(row.region_id)) || 'Umum (Lintas Wilayah)',
      regionId: row.region_id,
      description: row.description,
      usageNotes: row.usage_notes ?? '',
      sourceAttribution: row.source_attribution,
      validationStatus:
        row.validation_status === 'Dalam Tinjauan' || row.validation_status === 'Sumber Belum Lengkap'
          ? row.validation_status
          : 'Terverifikasi Manusia',
      durationSec: Number(row.duration_sec) || 2.0,
      movementPhases: phases,
      motionParameters: {
        handshape: String(params.handshape ?? 'Belum terdokumentasi'),
        position: String(params.position ?? 'Belum terdokumentasi'),
        orientation: String(params.orientation ?? 'Belum terdokumentasi'),
        direction: String(params.direction ?? 'Belum terdokumentasi'),
        sequence: String(params.sequence ?? 'Belum terdokumentasi'),
        bodyRelative: String(params.bodyRelative ?? 'Belum terdokumentasi'),
      },
      variants: variantsByVocab.get(row.id) ?? [],
      relatedIds: relatedByVocab.get(row.id) ?? [],
    };
  });

  const lessons: CoachLesson[] = (lessonsRes.data ?? []).map((l) => ({
    id: l.id,
    title: l.title,
    category: categoryNameById.get(l.category_id ?? '') ?? 'Pembelajaran BISINDO',
    difficulty:
      l.difficulty === 'Menengah' || l.difficulty === 'Terapan' ? l.difficulty : 'Dasar',
    durationMinutes: l.estimated_minutes,
    objective: l.description,
    vocabularyIds: Array.isArray(l.vocabulary_ids) ? l.vocabulary_ids.map(String) : [],
    regionalNote: l.regional_note ?? '',
  }));

  const categoriesTree = buildCategoryTree(
    (categoriesRes.data ?? []).map((c) => ({
      id: c.id,
      parent_id: c.parent_id,
      name: c.name,
      description: c.description,
      order_index: c.order_index,
    }))
  );

  const contexts: ContextOption[] = (contextsRes.data ?? []).map((ctx) => ({
    id: ctx.id,
    label: ctx.name,
    description: ctx.description,
  }));

  const datasetSources: DatasetSourceItem[] = (sourcesRes.data ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    sourceUrl: s.source_url,
    licenseInformation: s.license_information,
    regionalCoverage: s.regional_coverage,
    usageConditions: s.usage_conditions,
    verificationStatus: s.verification_status,
  }));

  const aiModels: AiModelVersionItem[] = (modelsRes.data ?? []).map((m) => ({
    id: m.id,
    version: m.version,
    isActive: m.is_active,
    modelStoragePath: m.model_storage_path,
    labelsStoragePath: m.labels_storage_path,
    evaluationMetrics:
      m.evaluation_metrics && typeof m.evaluation_metrics === 'object' && !Array.isArray(m.evaluation_metrics)
        ? (m.evaluation_metrics as Record<string, unknown>)
        : {},
    supportedVocabulary: Array.isArray(m.supported_vocabulary)
      ? m.supported_vocabulary.map(String)
      : [],
    coverageMetadata:
      m.coverage_metadata && typeof m.coverage_metadata === 'object' && !Array.isArray(m.coverage_metadata)
        ? (m.coverage_metadata as Record<string, unknown>)
        : {},
    createdAt: m.created_at,
  }));

  const rawModelSetting =
    settingsRes.data?.value && typeof settingsRes.data.value === 'object' && !Array.isArray(settingsRes.data.value)
      ? (settingsRes.data.value as Record<string, unknown>)
      : {};

  return {
    regions: (regionsRes.data ?? []).map((r) => ({ id: r.id, name: r.name, province: r.province })),
    categoriesTree,
    contexts,
    vocabulary,
    lessons,
    datasetSources,
    aiModels,
    activeModelStatus: {
      status: String(rawModelSetting.status ?? 'not_loaded'),
      note: String(
        rawModelSetting.note ??
          'Belum ada artefak model TensorFlow.js terlatih yang dipublikasikan.'
      ),
    },
  };
}

export interface UserSessionHydration {
  authUserId: string;
  email: string;
  fullName: string;
  isGuest: boolean;
  role: UserRole;
  purpose: string;
  regionalPreference: string;
  defaultContext: string;
  speechRate: number;
  autoSpeakConfirmed: boolean;
  saveHistoryConsent: boolean;
  reducedMotion: boolean;
  highContrastBorders: boolean;
  bookmarks: string[];
  reviewRecords: ReviewScheduleRecord[];
  practiceHistory: PracticeAttemptRecord[];
  contributions: ContributionItem[];
  auditLogs: AuditLogEntry[];
}

export async function fetchAuthenticatedUserHydration(
  userId: string,
  email: string,
  vocabulary: VocabularyEntry[],
  lessons: CoachLesson[]
): Promise<UserSessionHydration> {
  const supabase = createClient();

  const [
    profileRes,
    rolesRes,
    prefsRes,
    bookmarksRes,
    reviewsRes,
    attemptsRes,
    contribsRes,
    auditRes,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('user_roles').select('role').eq('user_id', userId),
    supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('bookmarks').select('vocabulary_id').eq('user_id', userId),
    supabase.from('vocabulary_review_schedule').select('*').eq('user_id', userId),
    supabase
      .from('practice_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase.from('contributions').select('*').order('created_at', { ascending: false }),
    supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(30),
  ]);

  const rolesList = (rolesRes.data ?? []).map((r) => r.role as UserRole);
  const roleHierarchy: UserRole[] = ['admin', 'validator', 'contributor', 'officer', 'user', 'guest'];
  const effectiveRole: UserRole =
    roleHierarchy.find((r) => rolesList.includes(r)) ??
    (profileRes.data?.is_guest ? 'guest' : 'user');

  const vocabMap = new Map(vocabulary.map((v) => [v.id, v]));
  const lessonMap = new Map(lessons.map((l) => [l.id, l]));

  const accessPrefs =
    prefsRes.data?.accessibility_preferences &&
    typeof prefsRes.data.accessibility_preferences === 'object' &&
    !Array.isArray(prefsRes.data.accessibility_preferences)
      ? (prefsRes.data.accessibility_preferences as Record<string, unknown>)
      : {};
  const commPrefs =
    prefsRes.data?.communication_preferences &&
    typeof prefsRes.data.communication_preferences === 'object' &&
    !Array.isArray(prefsRes.data.communication_preferences)
      ? (prefsRes.data.communication_preferences as Record<string, unknown>)
      : {};

  const contribIds = (contribsRes.data ?? []).map((c) => c.id);
  const reportsRes =
    contribIds.length > 0
      ? await supabase
          .from('contribution_quality_reports')
          .select('*')
          .in('contribution_id', contribIds)
      : { data: [] };

  const reportByContribId = new Map(
    (reportsRes.data ?? []).map((rep) => [rep.contribution_id, rep])
  );

  const contributions: ContributionItem[] = (contribsRes.data ?? []).map((c) => {
    const rep = reportByContribId.get(c.id);
    const checks = Array.isArray(rep?.checks)
      ? (rep.checks as unknown as QualityCheckMetric[])
      : [];
    const history = Array.isArray(c.revision_history)
      ? (c.revision_history as Array<{ date: string; actor: string; note: string }>)
      : [];

    return {
      id: c.id,
      referenceCode: c.reference_code,
      type: c.contribution_type as ContributionItem['type'],
      gloss: c.vocabulary_label,
      category: c.category_id ?? 'Umum',
      region: c.region_id ?? 'Semua Wilayah',
      contributorName: c.contributor_name,
      sourceInfo: c.source_information,
      description: c.description,
      usageNotes: c.usage_notes ?? '',
      fileName: c.file_name,
      fileSize: c.file_size_label ?? 'Tidak tercatat',
      submittedAt: new Date(c.created_at).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      status: c.status as ContributionItem['status'],
      overallTechnicalStatus: c.overall_technical_status as ContributionItem['overallTechnicalStatus'],
      publishConsent: true,
      trainingDatasetConsent: false,
      validatorNotes: c.validator_notes ?? undefined,
      qualityMetrics: checks,
      revisionHistory: history,
    };
  });

  return {
    authUserId: userId,
    email,
    fullName: profileRes.data?.full_name ?? (profileRes.data?.is_guest ? 'Pengguna Tamu' : 'Pengguna Signova'),
    isGuest: Boolean(profileRes.data?.is_guest || effectiveRole === 'guest'),
    role: effectiveRole,
    purpose: profileRes.data?.purpose ?? 'Berkomunikasi menggunakan BISINDO',
    regionalPreference: prefsRes.data?.preferred_region_id ?? 'Semua Wilayah',
    defaultContext: prefsRes.data?.default_context_id ?? 'umum',
    speechRate: Number(commPrefs.speechRate ?? 1.0),
    autoSpeakConfirmed: Boolean(commPrefs.autoSpeakConfirmed ?? false),
    saveHistoryConsent: Boolean(commPrefs.saveHistoryConsent ?? false),
    reducedMotion: Boolean(accessPrefs.reducedMotion ?? false),
    highContrastBorders: Boolean(accessPrefs.highContrastBorders ?? false),
    bookmarks: (bookmarksRes.data ?? []).map((b) => b.vocabulary_id),
    reviewRecords: (reviewsRes.data ?? []).map((r) => ({
      id: r.id,
      vocabId: r.vocabulary_id,
      gloss: vocabMap.get(r.vocabulary_id)?.gloss ?? r.vocabulary_id,
      intervalDays: r.review_interval_days,
      easeFactor: Number(r.ease_factor),
      nextReviewAt: r.next_review_at,
      lastReviewAt: r.last_review_at,
      completedReviews: r.completed_reviews,
      recommendationReason: r.recommendation_reason ?? 'Jadwal pengulangan adaptif.',
      lastFeedbackSummary: r.last_feedback_summary ?? 'Belum ada catatan latihan.',
    })),
    practiceHistory: (attemptsRes.data ?? []).map((a) => ({
      id: a.id,
      date: new Date(a.created_at).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      gloss: vocabMap.get(a.vocabulary_id)?.gloss ?? a.vocabulary_id,
      lessonTitle: (a.lesson_id && lessonMap.get(a.lesson_id)?.title) || 'Latihan Mandiri',
      note: a.feedback_summary,
      trackingQuality: a.tracking_quality,
    })),
    contributions,
    auditLogs: (auditRes.data ?? []).map((l) => ({
      id: l.id,
      timestamp: new Date(l.created_at).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      actor: l.actor_name,
      role: l.actor_role,
      action: l.action,
      target: l.target,
    })),
  };
}
