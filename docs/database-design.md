# Desain Basis Data & Backend Signova (Supabase PostgreSQL 17)

Skema backend Signova diterapkan pada proyek Supabase `ekwzriykgtsgmqqlzxhc` menggunakan dua berkas migrasi berversi, berkas seed awal, serta satu Edge Function aktif.

## Relasi Entitas Inti

```mermaid
erDiagram
  profiles ||--o{ user_roles : memiliki
  profiles ||--o| user_preferences : mengatur
  regions ||--o{ vocabulary : asal_utama
  categories ||--o{ vocabulary : mengelompokkan
  vocabulary ||--o{ sign_variants : memiliki_varian
  contexts ||--o{ context_vocabulary_relations : berbobot
  vocabulary ||--o{ context_vocabulary_relations : terkait
  conversation_rooms ||--o{ room_participants : beranggotakan
  conversation_rooms ||--o{ conversation_messages : menyimpan
  lessons ||--o{ lesson_vocabulary : berisi
  vocabulary ||--o{ bookmarks : ditandai
  contributions ||--o{ contribution_quality_reports : dianalisis
  contributions ||--o{ validation_records : ditinjau
```

## Daftar Migrasi & Seed Terapan

1. [`supabase/migrations/20261127000100_initial_signova_schema.sql`](file:///d:/Project%20VS%20code/Signova/supabase/migrations/20261127000100_initial_signova_schema.sql)
   - **Pengguna & Peran**: `profiles`, `user_roles`, `user_preferences`, `guest_sessions`.
   - **Kamus, Konteks, & Relasi**: `regions`, `categories`, `contexts`, `vocabulary`, `sign_variants`, `vocabulary_relations`, `context_vocabulary_relations`, `bookmarks`.
   - **Komunikasi Realtime**: `conversation_rooms`, `room_participants`, `conversation_messages`.
   - **Pembelajaran & Coach**: `lessons`, `lesson_vocabulary`, `learning_progress`, `practice_attempts`, `vocabulary_review_schedule`, `learning_recommendations`, `sign_reference_features`, `coach_feedback_rules`.
   - **Komunitas, Dataset, & Tata Kelola**: `consent_records`, `contributions`, `contribution_consents`, `contribution_quality_reports`, `contribution_quality_checks`, `validation_records`, `dataset_sources`, `dataset_versions`, `training_samples`, `dataset_sample_membership`, `ai_model_versions`, `model_label_mappings`, `model_evaluation_runs`, `user_reports`, `notifications`, `audit_logs`, `application_settings`.
   - Seluruh kolom *foreign key* dilengkapi indeks B-tree eksplisit.

2. [`supabase/migrations/20261127000200_rls_triggers_and_storage.sql`](file:///d:/Project%20VS%20code/Signova/supabase/migrations/20261127000200_rls_triggers_and_storage.sql)
   - Mengaktifkan Row Level Security (RLS) pada seluruh tabel `public`.
   - Menambahkan fungsi keamanan `private.has_role` dan `private.is_room_participant` dengan `SET search_path = ''`.
   - Trigger `on_auth_user_created` (`public.handle_new_user`) otomatis membuat baris awal `profiles`, `user_roles` (`member`), dan `user_preferences`.
   - RPC `public.join_room_by_code` memungkinkan pengguna terotentikasi bergabung ke ruang percakapan berdasar kode unik tanpa membuka seluruh daftar ruang publik.
   - Mengaktifkan publikasi Realtime pada `conversation_messages`, `room_participants`, dan `conversation_rooms`.
   - Menyediakan Storage bucket `reference-videos` (baca publik) dan `contribution-videos` (privat pemilik serta validator/admin).

3. [`supabase/seed.sql`](file:///d:/Project%20VS%20code/Signova/supabase/seed.sql)
   - Terverifikasi melalui query SQL langsung berisi: `7` wilayah, `13` kategori, `6` konteks, `14` kosakata, `7` varian isyarat, `4` modul latihan, dan `2` sumber dataset, serta konfigurasi awal `application_settings` (`active_model_status`).

4. [`supabase/functions/contribution-quality-audit/index.ts`](file:///d:/Project%20VS%20code/Signova/supabase/functions/contribution-quality-audit/index.ts)
   - Diterapkan aktif (`ACTIVE`, versi `1`, `verify_jwt: true`) ke proyek `ekwzriykgtsgmqqlzxhc`.
   - Menyimpan ringkasan dan pemeriksaan teknis ke `contribution_quality_reports` dan `contribution_quality_checks` memakai kredensial pemanggil (tetap menghormati kebijakan RLS) serta selalu menandai `human_review_required: true`.

5. **Tipe TypeScript Otomatis**: Dihasilkan dari proyek live ke [`web/src/types/database.types.ts`](file:///d:/Project%20VS%20code/Signova/web/src/types/database.types.ts).
