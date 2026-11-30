-- Signova v1.2 Initial PostgreSQL Schema
-- Compliant with Supabase Postgres Best Practices (explicit FK indexes, timestamptz, private schema)

create schema if not exists private;
revoke all on schema private from public;

-- ==========================================
-- 1. CORE USER TABLES
-- ==========================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  preferred_language text not null default 'id',
  purpose text not null default 'Berkomunikasi menggunakan BISINDO',
  is_guest boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('guest', 'user', 'officer', 'contributor', 'validator', 'admin')),
  granted_by uuid references auth.users(id) on delete set null,
  granted_at timestamptz not null default now(),
  unique (user_id, role)
);
create index if not exists user_roles_user_id_idx on public.user_roles (user_id);
create index if not exists user_roles_granted_by_idx on public.user_roles (granted_by);

-- ==========================================
-- 2. DICTIONARY & CONTEXT TABLES
-- ==========================================

create table if not exists public.regions (
  id text primary key,
  name text not null unique,
  province text,
  description text
);

create table if not exists public.categories (
  id text primary key,
  parent_id text references public.categories(id) on delete set null,
  name text not null,
  description text,
  order_index int not null default 0
);
create index if not exists categories_parent_id_idx on public.categories (parent_id);

create table if not exists public.contexts (
  id text primary key,
  name text not null,
  description text not null,
  order_index int not null default 0
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  default_context_id text not null default 'umum' references public.contexts(id) on delete restrict,
  preferred_region_id text references public.regions(id) on delete set null,
  accessibility_preferences jsonb not null default '{"reducedMotion":false,"highContrastBorders":false}'::jsonb,
  communication_preferences jsonb not null default '{"speechRate":1.0,"autoSpeakConfirmed":false,"saveHistoryConsent":false}'::jsonb,
  updated_at timestamptz not null default now()
);
create index if not exists user_preferences_default_context_id_idx on public.user_preferences (default_context_id);
create index if not exists user_preferences_preferred_region_id_idx on public.user_preferences (preferred_region_id);

create table if not exists public.vocabulary (
  id text primary key,
  gloss text not null unique,
  label text not null,
  description text not null,
  usage_notes text,
  category_id text not null references public.categories(id) on delete restrict,
  region_id text references public.regions(id) on delete set null,
  source_attribution text not null,
  validation_status text not null default 'Terverifikasi Manusia',
  duration_sec numeric(5,2) not null default 2.0,
  movement_phases jsonb not null default '[]'::jsonb,
  motion_parameters jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists vocabulary_category_id_idx on public.vocabulary (category_id);
create index if not exists vocabulary_region_id_idx on public.vocabulary (region_id);

create table if not exists public.sign_variants (
  id text primary key,
  vocabulary_id text not null references public.vocabulary(id) on delete cascade,
  label text not null,
  region_id text references public.regions(id) on delete set null,
  regional_metadata_status text not null default 'Tercatat',
  video_storage_path text,
  duration_sec numeric(5,2) not null default 2.0,
  usage_notes text,
  source_information text not null,
  validation_status text not null default 'Terverifikasi Manusia',
  validated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists sign_variants_vocabulary_id_idx on public.sign_variants (vocabulary_id);
create index if not exists sign_variants_region_id_idx on public.sign_variants (region_id);
create index if not exists sign_variants_validated_by_idx on public.sign_variants (validated_by);

create table if not exists public.vocabulary_relations (
  source_vocabulary_id text not null references public.vocabulary(id) on delete cascade,
  target_vocabulary_id text not null references public.vocabulary(id) on delete cascade,
  relation_type text not null default 'related',
  relevance_weight numeric(4,2) not null default 0.50,
  primary key (source_vocabulary_id, target_vocabulary_id)
);
create index if not exists vocabulary_relations_target_idx on public.vocabulary_relations (target_vocabulary_id);

create table if not exists public.bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  vocabulary_id text not null references public.vocabulary(id) on delete cascade,
  sign_variant_id text references public.sign_variants(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, vocabulary_id)
);
create index if not exists bookmarks_vocabulary_id_idx on public.bookmarks (vocabulary_id);
create index if not exists bookmarks_sign_variant_id_idx on public.bookmarks (sign_variant_id);

create table if not exists public.context_vocabulary_relations (
  context_id text not null references public.contexts(id) on delete cascade,
  vocabulary_id text not null references public.vocabulary(id) on delete cascade,
  relevance_weight numeric(4,2) not null default 0.10,
  updated_at timestamptz not null default now(),
  primary key (context_id, vocabulary_id)
);
create index if not exists context_vocab_vocabulary_id_idx on public.context_vocabulary_relations (vocabulary_id);

-- ==========================================
-- 3. COMMUNICATION & REALTIME TABLES
-- ==========================================

create table if not exists public.conversation_rooms (
  id uuid default gen_random_uuid() primary key,
  room_code text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  status text not null default 'active' check (status in ('waiting', 'active', 'ended')),
  mode text not null default 'dual' check (mode in ('single', 'dual')),
  history_enabled boolean not null default false,
  expires_at timestamptz not null default (now() + interval '12 hours'),
  created_at timestamptz not null default now()
);
create index if not exists conversation_rooms_created_by_idx on public.conversation_rooms (created_by);

create table if not exists public.guest_sessions (
  id uuid default gen_random_uuid() primary key,
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  display_name text not null default 'Pengguna Tamu',
  expires_at timestamptz not null default (now() + interval '12 hours'),
  created_at timestamptz not null default now()
);

create table if not exists public.room_participants (
  id uuid default gen_random_uuid() primary key,
  room_id uuid not null references public.conversation_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  guest_session_id uuid references public.guest_sessions(id) on delete set null,
  display_name text not null,
  role_label text not null default 'Peserta',
  history_consent boolean not null default false,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  unique (room_id, user_id)
);
create index if not exists room_participants_room_id_idx on public.room_participants (room_id);
create index if not exists room_participants_user_id_idx on public.room_participants (user_id);
create index if not exists room_participants_guest_session_id_idx on public.room_participants (guest_session_id);

create table if not exists public.conversation_messages (
  id uuid default gen_random_uuid() primary key,
  room_id uuid not null references public.conversation_rooms(id) on delete cascade,
  sender_participant_id uuid not null references public.room_participants(id) on delete cascade,
  sender_user_id uuid not null references auth.users(id) on delete cascade,
  message_type text not null check (message_type in ('sign_to_text', 'speech_to_text', 'manual_text')),
  content text not null,
  confirmed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists conversation_messages_room_id_idx on public.conversation_messages (room_id, created_at);
create index if not exists conversation_messages_sender_participant_id_idx on public.conversation_messages (sender_participant_id);
create index if not exists conversation_messages_sender_user_id_idx on public.conversation_messages (sender_user_id);

-- ==========================================
-- 4. DATASET & AI MODEL REGISTRY TABLES
-- ==========================================

create table if not exists public.dataset_sources (
  id text primary key,
  name text not null,
  source_url text,
  license_information text not null,
  regional_coverage text not null,
  usage_conditions text not null,
  verification_status text not null default 'Terverifikasi'
);

create table if not exists public.dataset_versions (
  id uuid default gen_random_uuid() primary key,
  version text not null unique,
  source_metadata jsonb not null default '{}'::jsonb,
  sample_count int not null default 0,
  vocabulary_count int not null default 0,
  regional_coverage text not null,
  variant_coverage text,
  preprocessing_version text not null default '1.0',
  created_at timestamptz not null default now()
);

create table if not exists public.ai_model_versions (
  id uuid default gen_random_uuid() primary key,
  dataset_version_id uuid references public.dataset_versions(id) on delete set null,
  version text not null unique,
  model_storage_path text,
  labels_storage_path text,
  evaluation_metrics jsonb not null default '{}'::jsonb,
  supported_vocabulary jsonb not null default '[]'::jsonb,
  coverage_metadata jsonb not null default '{}'::jsonb,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists ai_model_versions_dataset_version_id_idx on public.ai_model_versions (dataset_version_id);

create table if not exists public.model_label_mappings (
  model_version_id uuid not null references public.ai_model_versions(id) on delete cascade,
  model_label text not null,
  vocabulary_id text not null references public.vocabulary(id) on delete restrict,
  sign_variant_id text references public.sign_variants(id) on delete set null,
  primary key (model_version_id, model_label)
);
create index if not exists model_label_mappings_vocabulary_id_idx on public.model_label_mappings (vocabulary_id);
create index if not exists model_label_mappings_sign_variant_id_idx on public.model_label_mappings (sign_variant_id);

create table if not exists public.model_evaluation_runs (
  id uuid default gen_random_uuid() primary key,
  model_version_id uuid not null references public.ai_model_versions(id) on delete cascade,
  evaluation_type text not null,
  dataset_reference text not null,
  metrics jsonb not null default '{}'::jsonb,
  configuration jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists model_evaluation_runs_model_version_id_idx on public.model_evaluation_runs (model_version_id);

-- ==========================================
-- 5. LEARNING, COACH & SIMILARITY TABLES
-- ==========================================

create table if not exists public.lessons (
  id text primary key,
  category_id text references public.categories(id) on delete set null,
  title text not null,
  description text not null,
  difficulty text not null default 'Dasar' check (difficulty in ('Dasar', 'Menengah', 'Terapan')),
  estimated_minutes int not null default 10,
  order_index int not null default 0,
  vocabulary_ids jsonb not null default '[]'::jsonb,
  regional_note text,
  created_at timestamptz not null default now()
);
create index if not exists lessons_category_id_idx on public.lessons (category_id);

create table if not exists public.lesson_vocabulary (
  lesson_id text not null references public.lessons(id) on delete cascade,
  sign_variant_id text not null references public.sign_variants(id) on delete cascade,
  order_index int not null default 0,
  primary key (lesson_id, sign_variant_id)
);
create index if not exists lesson_vocabulary_sign_variant_id_idx on public.lesson_vocabulary (sign_variant_id);

create table if not exists public.learning_progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete cascade,
  completion_status text not null default 'in_progress' check (completion_status in ('not_started', 'in_progress', 'completed')),
  progress_percent int not null default 0 check (progress_percent between 0 and 100),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);
create index if not exists learning_progress_lesson_id_idx on public.learning_progress (lesson_id);

create table if not exists public.practice_attempts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text references public.lessons(id) on delete set null,
  vocabulary_id text not null references public.vocabulary(id) on delete cascade,
  sign_variant_id text references public.sign_variants(id) on delete set null,
  model_version_id uuid references public.ai_model_versions(id) on delete set null,
  recognition_result text,
  target_recognized boolean,
  tracking_quality text not null default 'good',
  feedback_summary text not null,
  created_at timestamptz not null default now()
);
create index if not exists practice_attempts_user_id_idx on public.practice_attempts (user_id, created_at desc);
create index if not exists practice_attempts_lesson_id_idx on public.practice_attempts (lesson_id);
create index if not exists practice_attempts_vocabulary_id_idx on public.practice_attempts (vocabulary_id);
create index if not exists practice_attempts_sign_variant_id_idx on public.practice_attempts (sign_variant_id);
create index if not exists practice_attempts_model_version_id_idx on public.practice_attempts (model_version_id);

create table if not exists public.vocabulary_review_schedule (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  vocabulary_id text not null references public.vocabulary(id) on delete cascade,
  review_interval_days int not null default 1,
  ease_factor numeric(4,2) not null default 2.50,
  next_review_at timestamptz not null default now(),
  last_review_at timestamptz,
  completed_reviews int not null default 0,
  recommendation_reason text,
  last_feedback_summary text,
  unique (user_id, vocabulary_id)
);
create index if not exists vocabulary_review_schedule_vocabulary_id_idx on public.vocabulary_review_schedule (vocabulary_id);

create table if not exists public.learning_recommendations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text references public.lessons(id) on delete cascade,
  vocabulary_id text references public.vocabulary(id) on delete cascade,
  reason text not null,
  priority int not null default 1,
  status text not null default 'active' check (status in ('active', 'skipped', 'completed')),
  created_at timestamptz not null default now()
);
create index if not exists learning_recommendations_user_id_idx on public.learning_recommendations (user_id);
create index if not exists learning_recommendations_lesson_id_idx on public.learning_recommendations (lesson_id);
create index if not exists learning_recommendations_vocabulary_id_idx on public.learning_recommendations (vocabulary_id);

create table if not exists public.sign_reference_features (
  id uuid default gen_random_uuid() primary key,
  sign_variant_id text not null references public.sign_variants(id) on delete cascade,
  feature_version text not null,
  reference_sequence_path text,
  feature_metadata jsonb not null default '{}'::jsonb,
  validation_status text not null default 'pending',
  created_at timestamptz not null default now()
);
create index if not exists sign_reference_features_sign_variant_id_idx on public.sign_reference_features (sign_variant_id);

create table if not exists public.coach_feedback_rules (
  id uuid default gen_random_uuid() primary key,
  sign_variant_id text not null references public.sign_variants(id) on delete cascade,
  feature_dimension text not null,
  feedback_rule text not null,
  validation_status text not null default 'Terverifikasi Manusia',
  validated_by uuid references auth.users(id) on delete set null
);
create index if not exists coach_feedback_rules_sign_variant_id_idx on public.coach_feedback_rules (sign_variant_id);
create index if not exists coach_feedback_rules_validated_by_idx on public.coach_feedback_rules (validated_by);

-- ==========================================
-- 6. COMMUNITY, CONSENT, VALIDATION & SUPPORT TABLES
-- ==========================================

create table if not exists public.consent_records (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  consent_type text not null check (consent_type in ('publication', 'training', 'conversation_history')),
  policy_version text not null default '1.2',
  granted_at timestamptz not null default now(),
  withdrawn_at timestamptz
);
create index if not exists consent_records_user_id_idx on public.consent_records (user_id);

create table if not exists public.contributions (
  id uuid default gen_random_uuid() primary key,
  reference_code text not null unique,
  contributor_id uuid not null references auth.users(id) on delete cascade,
  contributor_name text not null,
  contribution_type text not null check (contribution_type in ('Kosakata Baru', 'Variasi Isyarat', 'Koreksi Referensi', 'Laporan Referensi')),
  vocabulary_label text not null,
  region_id text references public.regions(id) on delete set null,
  source_information text not null,
  category_id text references public.categories(id) on delete set null,
  video_storage_path text,
  file_name text not null,
  file_size_label text,
  description text not null,
  usage_notes text,
  status text not null default 'Menunggu Tinjauan' check (status in ('Pemeriksaan Teknis', 'Menunggu Tinjauan', 'Perlu Revisi', 'Disetujui', 'Ditolak')),
  overall_technical_status text not null default 'Lolos Pemeriksaan Teknis' check (overall_technical_status in ('Lolos Pemeriksaan Teknis', 'Perlu Ditinjau', 'Disarankan Unggah Ulang', 'Pemeriksaan Gagal')),
  validator_notes text,
  revision_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists contributions_contributor_id_idx on public.contributions (contributor_id);
create index if not exists contributions_region_id_idx on public.contributions (region_id);
create index if not exists contributions_category_id_idx on public.contributions (category_id);

create table if not exists public.contribution_consents (
  contribution_id uuid not null references public.contributions(id) on delete cascade,
  consent_id uuid not null references public.consent_records(id) on delete cascade,
  primary key (contribution_id, consent_id)
);
create index if not exists contribution_consents_consent_id_idx on public.contribution_consents (consent_id);

create table if not exists public.contribution_quality_reports (
  id uuid default gen_random_uuid() primary key,
  contribution_id uuid not null references public.contributions(id) on delete cascade,
  quality_engine_version text not null default '1.0',
  overall_status text not null,
  processing_status text not null default 'completed',
  checks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists contribution_quality_reports_contribution_id_idx on public.contribution_quality_reports (contribution_id);

create table if not exists public.contribution_quality_checks (
  id bigint generated always as identity primary key,
  quality_report_id uuid not null references public.contribution_quality_reports(id) on delete cascade,
  check_type text not null,
  measured_value text not null,
  status text not null check (status in ('pass', 'warning', 'fail')),
  warning_message text,
  metadata jsonb not null default '{}'::jsonb
);
create index if not exists contribution_quality_checks_report_id_idx on public.contribution_quality_checks (quality_report_id);

create table if not exists public.validation_records (
  id uuid default gen_random_uuid() primary key,
  contribution_id uuid not null references public.contributions(id) on delete cascade,
  validator_id uuid not null references auth.users(id) on delete restrict,
  decision text not null check (decision in ('Disetujui', 'Perlu Revisi', 'Ditolak')),
  override_technical_warning boolean not null default false,
  notes text not null,
  reviewed_at timestamptz not null default now()
);
create index if not exists validation_records_contribution_id_idx on public.validation_records (contribution_id);
create index if not exists validation_records_validator_id_idx on public.validation_records (validator_id);

create table if not exists public.training_samples (
  id uuid default gen_random_uuid() primary key,
  sign_variant_id text not null references public.sign_variants(id) on delete restrict,
  anonymized_signer_id text not null,
  dataset_source_id text not null references public.dataset_sources(id) on delete restrict,
  storage_path text not null,
  consent_id uuid references public.consent_records(id) on delete set null,
  technical_quality_status text not null,
  validation_status text not null
);
create index if not exists training_samples_sign_variant_id_idx on public.training_samples (sign_variant_id);
create index if not exists training_samples_dataset_source_id_idx on public.training_samples (dataset_source_id);
create index if not exists training_samples_consent_id_idx on public.training_samples (consent_id);

create table if not exists public.dataset_sample_membership (
  dataset_version_id uuid not null references public.dataset_versions(id) on delete cascade,
  training_sample_id uuid not null references public.training_samples(id) on delete cascade,
  split_type text not null check (split_type in ('train', 'val', 'test')),
  primary key (dataset_version_id, training_sample_id)
);
create index if not exists dataset_sample_membership_sample_id_idx on public.dataset_sample_membership (training_sample_id);

create table if not exists public.user_reports (
  id uuid default gen_random_uuid() primary key,
  reporter_id uuid references auth.users(id) on delete set null,
  vocabulary_id text references public.vocabulary(id) on delete cascade,
  reason text not null,
  status text not null default 'terbuka',
  created_at timestamptz not null default now()
);
create index if not exists user_reports_reporter_id_idx on public.user_reports (reporter_id);
create index if not exists user_reports_vocabulary_id_idx on public.user_reports (vocabulary_id);

create table if not exists public.notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_id_idx on public.notifications (user_id, created_at desc);

create table if not exists public.audit_logs (
  id uuid default gen_random_uuid() primary key,
  actor_id uuid references auth.users(id) on delete set null,
  actor_name text not null,
  actor_role text not null,
  action text not null,
  target text not null,
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_actor_id_idx on public.audit_logs (actor_id);
create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);

create table if not exists public.application_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
