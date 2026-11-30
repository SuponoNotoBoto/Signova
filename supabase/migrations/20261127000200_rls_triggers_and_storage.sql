-- Signova v1.2 RLS Policies, Triggers, RPC, Realtime & Storage

-- ==========================================
-- 1. PRIVATE HELPER FUNCTIONS
-- ==========================================

create or replace function private.has_role(required_roles text[])
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = any(required_roles)
  );
$$;

create or replace function private.is_room_participant(target_room_id uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.room_participants
    where room_id = target_room_id
      and user_id = (select auth.uid())
      and left_at is null
  );
$$;

grant usage on schema private to authenticated;
revoke all on function private.has_role(text[]) from public, anon, service_role;
revoke all on function private.is_room_participant(uuid) from public, anon, service_role;
grant execute on function private.has_role(text[]) to authenticated;
grant execute on function private.is_room_participant(uuid) to authenticated;

-- ==========================================
-- 2. AUTH TRIGGER & SECURE RPC
-- ==========================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_is_guest boolean;
  v_name text;
begin
  v_is_guest := coalesce(new.is_anonymous, false);
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    case when v_is_guest then 'Pengguna Tamu' else 'Pengguna Signova' end
  );

  insert into public.profiles (id, full_name, is_guest)
  values (new.id, v_name, v_is_guest)
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, case when v_is_guest then 'guest' else 'user' end)
  on conflict (user_id, role) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  if v_is_guest then
    insert into public.guest_sessions (auth_user_id, display_name)
    values (new.id, v_name)
    on conflict (auth_user_id) do nothing;
  end if;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.join_room_by_code(
  p_room_code text,
  p_display_name text default 'Peserta',
  p_role_label text default 'Peserta'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_room_id uuid;
  v_guest_id uuid;
begin
  v_uid := (select auth.uid());
  if v_uid is null then
    raise exception 'Otentikasi diperlukan untuk bergabung ke ruang percakapan.';
  end if;

  select id into v_room_id
  from public.conversation_rooms
  where upper(room_code) = upper(trim(p_room_code))
    and status in ('waiting', 'active')
    and expires_at > now()
  limit 1;

  if v_room_id is null then
    raise exception 'Ruang percakapan tidak ditemukan atau sudah berakhir.';
  end if;

  select id into v_guest_id
  from public.guest_sessions
  where auth_user_id = v_uid
  limit 1;

  insert into public.room_participants (room_id, user_id, guest_session_id, display_name, role_label, left_at)
  values (
    v_room_id,
    v_uid,
    v_guest_id,
    coalesce(nullif(trim(p_display_name), ''), 'Peserta'),
    coalesce(nullif(trim(p_role_label), ''), 'Peserta'),
    null
  )
  on conflict (room_id, user_id) do update
  set display_name = excluded.display_name,
      role_label = excluded.role_label,
      left_at = null;

  return v_room_id;
end;
$$;

revoke execute on function public.join_room_by_code(text, text, text) from public, anon;
grant execute on function public.join_room_by_code(text, text, text) to authenticated;

-- ==========================================
-- 3. GRANTS & ENABLE ROW LEVEL SECURITY
-- ==========================================

grant usage on schema public to anon, authenticated;

-- Public read-only reference tables
grant select on public.regions, public.categories, public.contexts, public.vocabulary,
  public.sign_variants, public.vocabulary_relations, public.context_vocabulary_relations,
  public.lessons, public.lesson_vocabulary, public.sign_reference_features,
  public.coach_feedback_rules, public.dataset_sources, public.dataset_versions,
  public.ai_model_versions, public.model_label_mappings, public.model_evaluation_runs,
  public.application_settings to anon, authenticated;

-- Authenticated writable/user-scoped tables
grant select, insert, update, delete on public.profiles, public.user_preferences,
  public.bookmarks, public.conversation_rooms, public.room_participants,
  public.conversation_messages, public.learning_progress, public.practice_attempts,
  public.vocabulary_review_schedule, public.learning_recommendations,
  public.contributions, public.consent_records, public.contribution_consents,
  public.contribution_quality_reports, public.contribution_quality_checks,
  public.notifications, public.guest_sessions to authenticated;

grant select, insert, update, delete on public.user_roles, public.validation_records,
  public.training_samples, public.dataset_sample_membership, public.audit_logs to authenticated;

grant select, insert, update on public.regions, public.categories, public.contexts,
  public.vocabulary, public.sign_variants, public.vocabulary_relations,
  public.context_vocabulary_relations, public.lessons, public.lesson_vocabulary,
  public.dataset_sources, public.dataset_versions, public.ai_model_versions,
  public.model_label_mappings, public.model_evaluation_runs, public.application_settings to authenticated;

grant insert on public.user_reports to anon, authenticated;
grant select, update on public.user_reports to authenticated;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.regions enable row level security;
alter table public.categories enable row level security;
alter table public.contexts enable row level security;
alter table public.vocabulary enable row level security;
alter table public.sign_variants enable row level security;
alter table public.vocabulary_relations enable row level security;
alter table public.bookmarks enable row level security;
alter table public.context_vocabulary_relations enable row level security;
alter table public.conversation_rooms enable row level security;
alter table public.guest_sessions enable row level security;
alter table public.room_participants enable row level security;
alter table public.conversation_messages enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_vocabulary enable row level security;
alter table public.learning_progress enable row level security;
alter table public.practice_attempts enable row level security;
alter table public.vocabulary_review_schedule enable row level security;
alter table public.learning_recommendations enable row level security;
alter table public.sign_reference_features enable row level security;
alter table public.coach_feedback_rules enable row level security;
alter table public.contributions enable row level security;
alter table public.consent_records enable row level security;
alter table public.contribution_consents enable row level security;
alter table public.contribution_quality_reports enable row level security;
alter table public.contribution_quality_checks enable row level security;
alter table public.validation_records enable row level security;
alter table public.dataset_sources enable row level security;
alter table public.dataset_versions enable row level security;
alter table public.training_samples enable row level security;
alter table public.dataset_sample_membership enable row level security;
alter table public.ai_model_versions enable row level security;
alter table public.model_label_mappings enable row level security;
alter table public.model_evaluation_runs enable row level security;
alter table public.user_reports enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;
alter table public.application_settings enable row level security;

-- ==========================================
-- 4. RLS POLICIES (WRAPPED auth.uid() & STRICT TO CLAUSES)
-- ==========================================

-- Profiles
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or (select private.has_role(array['admin', 'validator'])));
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- User Roles (ordinary users cannot elevate roles)
create policy "user_roles_select_own_or_admin" on public.user_roles
  for select to authenticated
  using ((select auth.uid()) = user_id or (select private.has_role(array['admin'])));
create policy "user_roles_admin_insert" on public.user_roles
  for insert to authenticated
  with check ((select private.has_role(array['admin'])));
create policy "user_roles_admin_update" on public.user_roles
  for update to authenticated
  using ((select private.has_role(array['admin'])))
  with check ((select private.has_role(array['admin'])));
create policy "user_roles_admin_delete" on public.user_roles
  for delete to authenticated
  using ((select private.has_role(array['admin'])));

-- User Preferences
create policy "user_preferences_select_own" on public.user_preferences
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "user_preferences_insert_own" on public.user_preferences
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "user_preferences_update_own" on public.user_preferences
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Public Read Reference Tables + Admin Write
create policy "regions_public_read" on public.regions for select to anon, authenticated using (true);
create policy "regions_admin_write" on public.regions for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "categories_public_read" on public.categories for select to anon, authenticated using (true);
create policy "categories_admin_write" on public.categories for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "contexts_public_read" on public.contexts for select to anon, authenticated using (true);
create policy "contexts_admin_write" on public.contexts for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "vocabulary_public_read" on public.vocabulary for select to anon, authenticated using (true);
create policy "vocabulary_admin_write" on public.vocabulary for all to authenticated
  using ((select private.has_role(array['admin', 'validator'])))
  with check ((select private.has_role(array['admin', 'validator'])));

create policy "sign_variants_anon_read" on public.sign_variants
  for select to anon using (validation_status = 'Terverifikasi Manusia');
create policy "sign_variants_auth_read" on public.sign_variants
  for select to authenticated
  using (validation_status = 'Terverifikasi Manusia' or (select private.has_role(array['validator', 'admin'])));
create policy "sign_variants_admin_write" on public.sign_variants for all to authenticated
  using ((select private.has_role(array['admin', 'validator'])))
  with check ((select private.has_role(array['admin', 'validator'])));

create policy "vocabulary_relations_public_read" on public.vocabulary_relations for select to anon, authenticated using (true);
create policy "vocabulary_relations_admin_write" on public.vocabulary_relations for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "context_vocab_public_read" on public.context_vocabulary_relations for select to anon, authenticated using (true);
create policy "context_vocab_admin_write" on public.context_vocabulary_relations for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

-- Bookmarks
create policy "bookmarks_select_own" on public.bookmarks for select to authenticated using ((select auth.uid()) = user_id);
create policy "bookmarks_insert_own" on public.bookmarks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "bookmarks_delete_own" on public.bookmarks for delete to authenticated using ((select auth.uid()) = user_id);

-- Conversation Rooms, Guest Sessions, Participants & Messages
create policy "guest_sessions_own" on public.guest_sessions for all to authenticated
  using ((select auth.uid()) = auth_user_id) with check ((select auth.uid()) = auth_user_id);

create policy "conversation_rooms_select" on public.conversation_rooms
  for select to authenticated
  using (created_by = (select auth.uid()) or (select private.is_room_participant(id)));
create policy "conversation_rooms_insert" on public.conversation_rooms
  for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy "conversation_rooms_update" on public.conversation_rooms
  for update to authenticated
  using (created_by = (select auth.uid()) or (select private.is_room_participant(id)))
  with check (created_by = (select auth.uid()) or (select private.is_room_participant(id)));

create policy "room_participants_select" on public.room_participants
  for select to authenticated
  using ((select private.is_room_participant(room_id)) or user_id = (select auth.uid()));
create policy "room_participants_insert_own" on public.room_participants
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "room_participants_update_own" on public.room_participants
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "conversation_messages_select" on public.conversation_messages
  for select to authenticated
  using ((select private.is_room_participant(room_id)));
create policy "conversation_messages_insert" on public.conversation_messages
  for insert to authenticated
  with check (
    sender_user_id = (select auth.uid())
    and (select private.is_room_participant(room_id))
  );

-- Learning, Coach & Similarity
create policy "lessons_public_read" on public.lessons for select to anon, authenticated using (true);
create policy "lessons_admin_write" on public.lessons for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "lesson_vocab_public_read" on public.lesson_vocabulary for select to anon, authenticated using (true);
create policy "lesson_vocab_admin_write" on public.lesson_vocabulary for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "learning_progress_own" on public.learning_progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "practice_attempts_own" on public.practice_attempts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "review_schedule_own" on public.vocabulary_review_schedule for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "learning_recs_own" on public.learning_recommendations for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "sign_ref_features_public_read" on public.sign_reference_features for select to anon, authenticated using (true);
create policy "coach_feedback_rules_public_read" on public.coach_feedback_rules for select to anon, authenticated using (true);

-- Community, Consent, Quality Reports, Validation
create policy "consent_records_own" on public.consent_records for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "contributions_select" on public.contributions for select to authenticated
  using (contributor_id = (select auth.uid()) or (select private.has_role(array['validator', 'admin'])));
create policy "contributions_insert_own" on public.contributions for insert to authenticated
  with check (contributor_id = (select auth.uid()));
create policy "contributions_update" on public.contributions for update to authenticated
  using (contributor_id = (select auth.uid()) or (select private.has_role(array['validator', 'admin'])))
  with check (contributor_id = (select auth.uid()) or (select private.has_role(array['validator', 'admin'])));

create policy "contribution_consents_select" on public.contribution_consents for select to authenticated
  using (
    exists (
      select 1 from public.contributions c
      where c.id = contribution_id
        and (c.contributor_id = (select auth.uid()) or (select private.has_role(array['validator', 'admin'])))
    )
  );
create policy "contribution_consents_insert" on public.contribution_consents for insert to authenticated
  with check (
    exists (
      select 1 from public.contributions c
      where c.id = contribution_id and c.contributor_id = (select auth.uid())
    )
  );

create policy "quality_reports_select" on public.contribution_quality_reports for select to authenticated
  using (
    exists (
      select 1 from public.contributions c
      where c.id = contribution_id
        and (c.contributor_id = (select auth.uid()) or (select private.has_role(array['validator', 'admin'])))
    )
  );
create policy "quality_reports_insert" on public.contribution_quality_reports for insert to authenticated
  with check (
    exists (
      select 1 from public.contributions c
      where c.id = contribution_id and c.contributor_id = (select auth.uid())
    )
  );

create policy "quality_checks_select" on public.contribution_quality_checks for select to authenticated
  using (
    exists (
      select 1 from public.contribution_quality_reports r
      join public.contributions c on c.id = r.contribution_id
      where r.id = quality_report_id
        and (c.contributor_id = (select auth.uid()) or (select private.has_role(array['validator', 'admin'])))
    )
  );
create policy "quality_checks_insert" on public.contribution_quality_checks for insert to authenticated
  with check (
    exists (
      select 1 from public.contribution_quality_reports r
      join public.contributions c on c.id = r.contribution_id
      where r.id = quality_report_id and c.contributor_id = (select auth.uid())
    )
  );

create policy "validation_records_select" on public.validation_records for select to authenticated
  using (
    (select private.has_role(array['validator', 'admin']))
    or exists (
      select 1 from public.contributions c
      where c.id = contribution_id and c.contributor_id = (select auth.uid())
    )
  );
create policy "validation_records_insert" on public.validation_records for insert to authenticated
  with check ((select private.has_role(array['validator', 'admin'])) and validator_id = (select auth.uid()));

-- Dataset, Models, Audit, Settings, Reports, Notifications
create policy "dataset_sources_public_read" on public.dataset_sources for select to anon, authenticated using (true);
create policy "dataset_sources_admin_write" on public.dataset_sources for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "dataset_versions_public_read" on public.dataset_versions for select to anon, authenticated using (true);
create policy "dataset_versions_admin_write" on public.dataset_versions for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "training_samples_admin_only" on public.training_samples for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "dataset_membership_admin_only" on public.dataset_sample_membership for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "ai_model_versions_public_read" on public.ai_model_versions for select to anon, authenticated using (true);
create policy "ai_model_versions_admin_write" on public.ai_model_versions for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "model_label_mappings_public_read" on public.model_label_mappings for select to anon, authenticated using (true);
create policy "model_label_mappings_admin_write" on public.model_label_mappings for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "model_eval_runs_public_read" on public.model_evaluation_runs for select to anon, authenticated using (true);
create policy "model_eval_runs_admin_write" on public.model_evaluation_runs for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

create policy "user_reports_anon_insert" on public.user_reports for insert to anon
  with check (reporter_id is null and char_length(trim(reason)) > 0);
create policy "user_reports_auth_insert" on public.user_reports for insert to authenticated
  with check ((reporter_id is null or reporter_id = (select auth.uid())) and char_length(trim(reason)) > 0);
create policy "user_reports_select" on public.user_reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select private.has_role(array['admin', 'validator'])));
create policy "user_reports_admin_update" on public.user_reports for update to authenticated
  using ((select private.has_role(array['admin', 'validator'])))
  with check ((select private.has_role(array['admin', 'validator'])));

create policy "notifications_own" on public.notifications for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "audit_logs_select" on public.audit_logs for select to authenticated
  using (actor_id = (select auth.uid()) or (select private.has_role(array['validator', 'admin'])));
create policy "audit_logs_insert" on public.audit_logs for insert to authenticated
  with check (actor_id = (select auth.uid()));

create policy "application_settings_public_read" on public.application_settings for select to anon, authenticated using (true);
create policy "application_settings_admin_write" on public.application_settings for all to authenticated
  using ((select private.has_role(array['admin']))) with check ((select private.has_role(array['admin'])));

-- ==========================================
-- 5. SUPABASE REALTIME PUBLICATION
-- ==========================================

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'conversation_messages'
  ) then
    alter publication supabase_realtime add table public.conversation_messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'room_participants'
  ) then
    alter publication supabase_realtime add table public.room_participants;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'conversation_rooms'
  ) then
    alter publication supabase_realtime add table public.conversation_rooms;
  end if;
end $$;

-- ==========================================
-- 6. STORAGE BUCKETS & POLICIES
-- ==========================================

insert into storage.buckets (id, name, public)
values ('reference-videos', 'reference-videos', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('contribution-videos', 'contribution-videos', false)
on conflict (id) do nothing;

create policy "reference_videos_public_select" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'reference-videos');

create policy "reference_videos_admin_manage" on storage.objects
  for all to authenticated
  using (bucket_id = 'reference-videos' and (select private.has_role(array['admin', 'validator'])))
  with check (bucket_id = 'reference-videos' and (select private.has_role(array['admin', 'validator'])));

create policy "contribution_videos_owner_select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'contribution-videos'
    and (
      owner = (select auth.uid())
      or (select private.has_role(array['validator', 'admin']))
    )
  );

create policy "contribution_videos_owner_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'contribution-videos'
    and owner = (select auth.uid())
  );

create policy "contribution_videos_owner_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'contribution-videos'
    and owner = (select auth.uid())
  )
  with check (
    bucket_id = 'contribution-videos'
    and owner = (select auth.uid())
  );
