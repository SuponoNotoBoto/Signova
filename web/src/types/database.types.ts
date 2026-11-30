export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      ai_model_versions: {
        Row: {
          coverage_metadata: Json
          created_at: string
          dataset_version_id: string | null
          evaluation_metrics: Json
          id: string
          is_active: boolean
          labels_storage_path: string | null
          model_storage_path: string | null
          supported_vocabulary: Json
          version: string
        }
        Insert: {
          coverage_metadata?: Json
          created_at?: string
          dataset_version_id?: string | null
          evaluation_metrics?: Json
          id?: string
          is_active?: boolean
          labels_storage_path?: string | null
          model_storage_path?: string | null
          supported_vocabulary?: Json
          version: string
        }
        Update: {
          coverage_metadata?: Json
          created_at?: string
          dataset_version_id?: string | null
          evaluation_metrics?: Json
          id?: string
          is_active?: boolean
          labels_storage_path?: string | null
          model_storage_path?: string | null
          supported_vocabulary?: Json
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_model_versions_dataset_version_id_fkey"
            columns: ["dataset_version_id"]
            isOneToOne: false
            referencedRelation: "dataset_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      application_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          actor_name: string
          actor_role: string
          created_at: string
          id: string
          target: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          actor_name: string
          actor_role: string
          created_at?: string
          id?: string
          target: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_name?: string
          actor_role?: string
          created_at?: string
          id?: string
          target?: string
        }
        Relationships: []
      }
      bookmarks: {
        Row: {
          created_at: string
          sign_variant_id: string | null
          user_id: string
          vocabulary_id: string
        }
        Insert: {
          created_at?: string
          sign_variant_id?: string | null
          user_id: string
          vocabulary_id: string
        }
        Update: {
          created_at?: string
          sign_variant_id?: string | null
          user_id?: string
          vocabulary_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookmarks_sign_variant_id_fkey"
            columns: ["sign_variant_id"]
            isOneToOne: false
            referencedRelation: "sign_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookmarks_vocabulary_id_fkey"
            columns: ["vocabulary_id"]
            isOneToOne: false
            referencedRelation: "vocabulary"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          description: string | null
          id: string
          name: string
          order_index: number
          parent_id: string | null
        }
        Insert: {
          description?: string | null
          id: string
          name: string
          order_index?: number
          parent_id?: string | null
        }
        Update: {
          description?: string | null
          id?: string
          name?: string
          order_index?: number
          parent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      coach_feedback_rules: {
        Row: {
          feature_dimension: string
          feedback_rule: string
          id: string
          sign_variant_id: string
          validated_by: string | null
          validation_status: string
        }
        Insert: {
          feature_dimension: string
          feedback_rule: string
          id?: string
          sign_variant_id: string
          validated_by?: string | null
          validation_status?: string
        }
        Update: {
          feature_dimension?: string
          feedback_rule?: string
          id?: string
          sign_variant_id?: string
          validated_by?: string | null
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "coach_feedback_rules_sign_variant_id_fkey"
            columns: ["sign_variant_id"]
            isOneToOne: false
            referencedRelation: "sign_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      consent_records: {
        Row: {
          consent_type: string
          granted_at: string
          id: string
          policy_version: string
          user_id: string
          withdrawn_at: string | null
        }
        Insert: {
          consent_type: string
          granted_at?: string
          id?: string
          policy_version?: string
          user_id: string
          withdrawn_at?: string | null
        }
        Update: {
          consent_type?: string
          granted_at?: string
          id?: string
          policy_version?: string
          user_id?: string
          withdrawn_at?: string | null
        }
        Relationships: []
      }
      context_vocabulary_relations: {
        Row: {
          context_id: string
          relevance_weight: number
          updated_at: string
          vocabulary_id: string
        }
        Insert: {
          context_id: string
          relevance_weight?: number
          updated_at?: string
          vocabulary_id: string
        }
        Update: {
          context_id?: string
          relevance_weight?: number
          updated_at?: string
          vocabulary_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "context_vocabulary_relations_context_id_fkey"
            columns: ["context_id"]
            isOneToOne: false
            referencedRelation: "contexts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "context_vocabulary_relations_vocabulary_id_fkey"
            columns: ["vocabulary_id"]
            isOneToOne: false
            referencedRelation: "vocabulary"
            referencedColumns: ["id"]
          },
        ]
      }
      contexts: {
        Row: {
          description: string
          id: string
          name: string
          order_index: number
        }
        Insert: {
          description: string
          id: string
          name: string
          order_index?: number
        }
        Update: {
          description?: string
          id?: string
          name?: string
          order_index?: number
        }
        Relationships: []
      }
      contribution_consents: {
        Row: {
          consent_id: string
          contribution_id: string
        }
        Insert: {
          consent_id: string
          contribution_id: string
        }
        Update: {
          consent_id?: string
          contribution_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contribution_consents_consent_id_fkey"
            columns: ["consent_id"]
            isOneToOne: false
            referencedRelation: "consent_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contribution_consents_contribution_id_fkey"
            columns: ["contribution_id"]
            isOneToOne: false
            referencedRelation: "contributions"
            referencedColumns: ["id"]
          },
        ]
      }
      contribution_quality_checks: {
        Row: {
          check_type: string
          id: number
          measured_value: string
          metadata: Json
          quality_report_id: string
          status: string
          warning_message: string | null
        }
        Insert: {
          check_type: string
          id?: never
          measured_value: string
          metadata?: Json
          quality_report_id: string
          status: string
          warning_message?: string | null
        }
        Update: {
          check_type?: string
          id?: never
          measured_value?: string
          metadata?: Json
          quality_report_id?: string
          status?: string
          warning_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contribution_quality_checks_quality_report_id_fkey"
            columns: ["quality_report_id"]
            isOneToOne: false
            referencedRelation: "contribution_quality_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      contribution_quality_reports: {
        Row: {
          checks: Json
          contribution_id: string
          created_at: string
          id: string
          overall_status: string
          processing_status: string
          quality_engine_version: string
        }
        Insert: {
          checks?: Json
          contribution_id: string
          created_at?: string
          id?: string
          overall_status: string
          processing_status?: string
          quality_engine_version?: string
        }
        Update: {
          checks?: Json
          contribution_id?: string
          created_at?: string
          id?: string
          overall_status?: string
          processing_status?: string
          quality_engine_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "contribution_quality_reports_contribution_id_fkey"
            columns: ["contribution_id"]
            isOneToOne: false
            referencedRelation: "contributions"
            referencedColumns: ["id"]
          },
        ]
      }
      contributions: {
        Row: {
          category_id: string | null
          contribution_type: string
          contributor_id: string
          contributor_name: string
          created_at: string
          description: string
          file_name: string
          file_size_label: string | null
          id: string
          overall_technical_status: string
          reference_code: string
          region_id: string | null
          revision_history: Json
          source_information: string
          status: string
          updated_at: string
          usage_notes: string | null
          validator_notes: string | null
          video_storage_path: string | null
          vocabulary_label: string
        }
        Insert: {
          category_id?: string | null
          contribution_type: string
          contributor_id: string
          contributor_name: string
          created_at?: string
          description: string
          file_name: string
          file_size_label?: string | null
          id?: string
          overall_technical_status?: string
          reference_code: string
          region_id?: string | null
          revision_history?: Json
          source_information: string
          status?: string
          updated_at?: string
          usage_notes?: string | null
          validator_notes?: string | null
          video_storage_path?: string | null
          vocabulary_label: string
        }
        Update: {
          category_id?: string | null
          contribution_type?: string
          contributor_id?: string
          contributor_name?: string
          created_at?: string
          description?: string
          file_name?: string
          file_size_label?: string | null
          id?: string
          overall_technical_status?: string
          reference_code?: string
          region_id?: string | null
          revision_history?: Json
          source_information?: string
          status?: string
          updated_at?: string
          usage_notes?: string | null
          validator_notes?: string | null
          video_storage_path?: string | null
          vocabulary_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "contributions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contributions_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_messages: {
        Row: {
          confirmed_at: string
          content: string
          created_at: string
          id: string
          message_type: string
          room_id: string
          sender_participant_id: string
          sender_user_id: string
        }
        Insert: {
          confirmed_at?: string
          content: string
          created_at?: string
          id?: string
          message_type: string
          room_id: string
          sender_participant_id: string
          sender_user_id: string
        }
        Update: {
          confirmed_at?: string
          content?: string
          created_at?: string
          id?: string
          message_type?: string
          room_id?: string
          sender_participant_id?: string
          sender_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "conversation_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_messages_sender_participant_id_fkey"
            columns: ["sender_participant_id"]
            isOneToOne: false
            referencedRelation: "room_participants"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_rooms: {
        Row: {
          created_at: string
          created_by: string
          expires_at: string
          history_enabled: boolean
          id: string
          mode: string
          room_code: string
          status: string
        }
        Insert: {
          created_at?: string
          created_by: string
          expires_at?: string
          history_enabled?: boolean
          id?: string
          mode?: string
          room_code: string
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          expires_at?: string
          history_enabled?: boolean
          id?: string
          mode?: string
          room_code?: string
          status?: string
        }
        Relationships: []
      }
      dataset_sample_membership: {
        Row: {
          dataset_version_id: string
          split_type: string
          training_sample_id: string
        }
        Insert: {
          dataset_version_id: string
          split_type: string
          training_sample_id: string
        }
        Update: {
          dataset_version_id?: string
          split_type?: string
          training_sample_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dataset_sample_membership_dataset_version_id_fkey"
            columns: ["dataset_version_id"]
            isOneToOne: false
            referencedRelation: "dataset_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dataset_sample_membership_training_sample_id_fkey"
            columns: ["training_sample_id"]
            isOneToOne: false
            referencedRelation: "training_samples"
            referencedColumns: ["id"]
          },
        ]
      }
      dataset_sources: {
        Row: {
          id: string
          license_information: string
          name: string
          regional_coverage: string
          source_url: string | null
          usage_conditions: string
          verification_status: string
        }
        Insert: {
          id: string
          license_information: string
          name: string
          regional_coverage: string
          source_url?: string | null
          usage_conditions: string
          verification_status?: string
        }
        Update: {
          id?: string
          license_information?: string
          name?: string
          regional_coverage?: string
          source_url?: string | null
          usage_conditions?: string
          verification_status?: string
        }
        Relationships: []
      }
      dataset_versions: {
        Row: {
          created_at: string
          id: string
          preprocessing_version: string
          regional_coverage: string
          sample_count: number
          source_metadata: Json
          variant_coverage: string | null
          version: string
          vocabulary_count: number
        }
        Insert: {
          created_at?: string
          id?: string
          preprocessing_version?: string
          regional_coverage: string
          sample_count?: number
          source_metadata?: Json
          variant_coverage?: string | null
          version: string
          vocabulary_count?: number
        }
        Update: {
          created_at?: string
          id?: string
          preprocessing_version?: string
          regional_coverage?: string
          sample_count?: number
          source_metadata?: Json
          variant_coverage?: string | null
          version?: string
          vocabulary_count?: number
        }
        Relationships: []
      }
      guest_sessions: {
        Row: {
          auth_user_id: string | null
          created_at: string
          display_name: string
          expires_at: string
          id: string
        }
        Insert: {
          auth_user_id?: string | null
          created_at?: string
          display_name?: string
          expires_at?: string
          id?: string
        }
        Update: {
          auth_user_id?: string | null
          created_at?: string
          display_name?: string
          expires_at?: string
          id?: string
        }
        Relationships: []
      }
      learning_progress: {
        Row: {
          completed_at: string | null
          completion_status: string
          id: string
          lesson_id: string
          progress_percent: number
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          completion_status?: string
          id?: string
          lesson_id: string
          progress_percent?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          completion_status?: string
          id?: string
          lesson_id?: string
          progress_percent?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "learning_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      learning_recommendations: {
        Row: {
          created_at: string
          id: string
          lesson_id: string | null
          priority: number
          reason: string
          status: string
          user_id: string
          vocabulary_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          lesson_id?: string | null
          priority?: number
          reason: string
          status?: string
          user_id: string
          vocabulary_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          lesson_id?: string | null
          priority?: number
          reason?: string
          status?: string
          user_id?: string
          vocabulary_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "learning_recommendations_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "learning_recommendations_vocabulary_id_fkey"
            columns: ["vocabulary_id"]
            isOneToOne: false
            referencedRelation: "vocabulary"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_vocabulary: {
        Row: {
          lesson_id: string
          order_index: number
          sign_variant_id: string
        }
        Insert: {
          lesson_id: string
          order_index?: number
          sign_variant_id: string
        }
        Update: {
          lesson_id?: string
          order_index?: number
          sign_variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_vocabulary_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_vocabulary_sign_variant_id_fkey"
            columns: ["sign_variant_id"]
            isOneToOne: false
            referencedRelation: "sign_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          category_id: string | null
          created_at: string
          description: string
          difficulty: string
          estimated_minutes: number
          id: string
          order_index: number
          regional_note: string | null
          title: string
          vocabulary_ids: Json
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description: string
          difficulty?: string
          estimated_minutes?: number
          id: string
          order_index?: number
          regional_note?: string | null
          title: string
          vocabulary_ids?: Json
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string
          difficulty?: string
          estimated_minutes?: number
          id?: string
          order_index?: number
          regional_note?: string | null
          title?: string
          vocabulary_ids?: Json
        }
        Relationships: [
          {
            foreignKeyName: "lessons_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      model_evaluation_runs: {
        Row: {
          configuration: Json
          created_at: string
          dataset_reference: string
          evaluation_type: string
          id: string
          metrics: Json
          model_version_id: string
        }
        Insert: {
          configuration?: Json
          created_at?: string
          dataset_reference: string
          evaluation_type: string
          id?: string
          metrics?: Json
          model_version_id: string
        }
        Update: {
          configuration?: Json
          created_at?: string
          dataset_reference?: string
          evaluation_type?: string
          id?: string
          metrics?: Json
          model_version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "model_evaluation_runs_model_version_id_fkey"
            columns: ["model_version_id"]
            isOneToOne: false
            referencedRelation: "ai_model_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      model_label_mappings: {
        Row: {
          model_label: string
          model_version_id: string
          sign_variant_id: string | null
          vocabulary_id: string
        }
        Insert: {
          model_label: string
          model_version_id: string
          sign_variant_id?: string | null
          vocabulary_id: string
        }
        Update: {
          model_label?: string
          model_version_id?: string
          sign_variant_id?: string | null
          vocabulary_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "model_label_mappings_model_version_id_fkey"
            columns: ["model_version_id"]
            isOneToOne: false
            referencedRelation: "ai_model_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "model_label_mappings_sign_variant_id_fkey"
            columns: ["sign_variant_id"]
            isOneToOne: false
            referencedRelation: "sign_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "model_label_mappings_vocabulary_id_fkey"
            columns: ["vocabulary_id"]
            isOneToOne: false
            referencedRelation: "vocabulary"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          is_read: boolean
          title: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      practice_attempts: {
        Row: {
          created_at: string
          feedback_summary: string
          id: string
          lesson_id: string | null
          model_version_id: string | null
          recognition_result: string | null
          sign_variant_id: string | null
          target_recognized: boolean | null
          tracking_quality: string
          user_id: string
          vocabulary_id: string
        }
        Insert: {
          created_at?: string
          feedback_summary: string
          id?: string
          lesson_id?: string | null
          model_version_id?: string | null
          recognition_result?: string | null
          sign_variant_id?: string | null
          target_recognized?: boolean | null
          tracking_quality?: string
          user_id: string
          vocabulary_id: string
        }
        Update: {
          created_at?: string
          feedback_summary?: string
          id?: string
          lesson_id?: string | null
          model_version_id?: string | null
          recognition_result?: string | null
          sign_variant_id?: string | null
          target_recognized?: boolean | null
          tracking_quality?: string
          user_id?: string
          vocabulary_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "practice_attempts_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_attempts_model_version_id_fkey"
            columns: ["model_version_id"]
            isOneToOne: false
            referencedRelation: "ai_model_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_attempts_sign_variant_id_fkey"
            columns: ["sign_variant_id"]
            isOneToOne: false
            referencedRelation: "sign_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_attempts_vocabulary_id_fkey"
            columns: ["vocabulary_id"]
            isOneToOne: false
            referencedRelation: "vocabulary"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          is_guest: boolean
          preferred_language: string
          purpose: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          is_guest?: boolean
          preferred_language?: string
          purpose?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          is_guest?: boolean
          preferred_language?: string
          purpose?: string
          updated_at?: string
        }
        Relationships: []
      }
      regions: {
        Row: {
          description: string | null
          id: string
          name: string
          province: string | null
        }
        Insert: {
          description?: string | null
          id: string
          name: string
          province?: string | null
        }
        Update: {
          description?: string | null
          id?: string
          name?: string
          province?: string | null
        }
        Relationships: []
      }
      room_participants: {
        Row: {
          display_name: string
          guest_session_id: string | null
          history_consent: boolean
          id: string
          joined_at: string
          left_at: string | null
          role_label: string
          room_id: string
          user_id: string
        }
        Insert: {
          display_name: string
          guest_session_id?: string | null
          history_consent?: boolean
          id?: string
          joined_at?: string
          left_at?: string | null
          role_label?: string
          room_id: string
          user_id: string
        }
        Update: {
          display_name?: string
          guest_session_id?: string | null
          history_consent?: boolean
          id?: string
          joined_at?: string
          left_at?: string | null
          role_label?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_participants_guest_session_id_fkey"
            columns: ["guest_session_id"]
            isOneToOne: false
            referencedRelation: "guest_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_participants_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "conversation_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      sign_reference_features: {
        Row: {
          created_at: string
          feature_metadata: Json
          feature_version: string
          id: string
          reference_sequence_path: string | null
          sign_variant_id: string
          validation_status: string
        }
        Insert: {
          created_at?: string
          feature_metadata?: Json
          feature_version: string
          id?: string
          reference_sequence_path?: string | null
          sign_variant_id: string
          validation_status?: string
        }
        Update: {
          created_at?: string
          feature_metadata?: Json
          feature_version?: string
          id?: string
          reference_sequence_path?: string | null
          sign_variant_id?: string
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "sign_reference_features_sign_variant_id_fkey"
            columns: ["sign_variant_id"]
            isOneToOne: false
            referencedRelation: "sign_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      sign_variants: {
        Row: {
          created_at: string
          duration_sec: number
          id: string
          label: string
          region_id: string | null
          regional_metadata_status: string
          source_information: string
          usage_notes: string | null
          validated_by: string | null
          validation_status: string
          video_storage_path: string | null
          vocabulary_id: string
        }
        Insert: {
          created_at?: string
          duration_sec?: number
          id: string
          label: string
          region_id?: string | null
          regional_metadata_status?: string
          source_information: string
          usage_notes?: string | null
          validated_by?: string | null
          validation_status?: string
          video_storage_path?: string | null
          vocabulary_id: string
        }
        Update: {
          created_at?: string
          duration_sec?: number
          id?: string
          label?: string
          region_id?: string | null
          regional_metadata_status?: string
          source_information?: string
          usage_notes?: string | null
          validated_by?: string | null
          validation_status?: string
          video_storage_path?: string | null
          vocabulary_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sign_variants_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sign_variants_vocabulary_id_fkey"
            columns: ["vocabulary_id"]
            isOneToOne: false
            referencedRelation: "vocabulary"
            referencedColumns: ["id"]
          },
        ]
      }
      training_samples: {
        Row: {
          anonymized_signer_id: string
          consent_id: string | null
          dataset_source_id: string
          id: string
          sign_variant_id: string
          storage_path: string
          technical_quality_status: string
          validation_status: string
        }
        Insert: {
          anonymized_signer_id: string
          consent_id?: string | null
          dataset_source_id: string
          id?: string
          sign_variant_id: string
          storage_path: string
          technical_quality_status: string
          validation_status: string
        }
        Update: {
          anonymized_signer_id?: string
          consent_id?: string | null
          dataset_source_id?: string
          id?: string
          sign_variant_id?: string
          storage_path?: string
          technical_quality_status?: string
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_samples_consent_id_fkey"
            columns: ["consent_id"]
            isOneToOne: false
            referencedRelation: "consent_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_samples_dataset_source_id_fkey"
            columns: ["dataset_source_id"]
            isOneToOne: false
            referencedRelation: "dataset_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_samples_sign_variant_id_fkey"
            columns: ["sign_variant_id"]
            isOneToOne: false
            referencedRelation: "sign_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          accessibility_preferences: Json
          communication_preferences: Json
          default_context_id: string
          preferred_region_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          accessibility_preferences?: Json
          communication_preferences?: Json
          default_context_id?: string
          preferred_region_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          accessibility_preferences?: Json
          communication_preferences?: Json
          default_context_id?: string
          preferred_region_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_default_context_id_fkey"
            columns: ["default_context_id"]
            isOneToOne: false
            referencedRelation: "contexts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_preferences_preferred_region_id_fkey"
            columns: ["preferred_region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          reporter_id: string | null
          status: string
          vocabulary_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          reason: string
          reporter_id?: string | null
          status?: string
          vocabulary_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          reporter_id?: string | null
          status?: string
          vocabulary_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_reports_vocabulary_id_fkey"
            columns: ["vocabulary_id"]
            isOneToOne: false
            referencedRelation: "vocabulary"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          granted_at: string
          granted_by: string | null
          id: number
          role: string
          user_id: string
        }
        Insert: {
          granted_at?: string
          granted_by?: string | null
          id?: never
          role: string
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          id?: never
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      validation_records: {
        Row: {
          contribution_id: string
          decision: string
          id: string
          notes: string
          override_technical_warning: boolean
          reviewed_at: string
          validator_id: string
        }
        Insert: {
          contribution_id: string
          decision: string
          id?: string
          notes: string
          override_technical_warning?: boolean
          reviewed_at?: string
          validator_id: string
        }
        Update: {
          contribution_id?: string
          decision?: string
          id?: string
          notes?: string
          override_technical_warning?: boolean
          reviewed_at?: string
          validator_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "validation_records_contribution_id_fkey"
            columns: ["contribution_id"]
            isOneToOne: false
            referencedRelation: "contributions"
            referencedColumns: ["id"]
          },
        ]
      }
      vocabulary: {
        Row: {
          category_id: string
          created_at: string
          description: string
          duration_sec: number
          gloss: string
          id: string
          label: string
          motion_parameters: Json
          movement_phases: Json
          region_id: string | null
          source_attribution: string
          updated_at: string
          usage_notes: string | null
          validation_status: string
        }
        Insert: {
          category_id: string
          created_at?: string
          description: string
          duration_sec?: number
          gloss: string
          id: string
          label: string
          motion_parameters?: Json
          movement_phases?: Json
          region_id?: string | null
          source_attribution: string
          updated_at?: string
          usage_notes?: string | null
          validation_status?: string
        }
        Update: {
          category_id?: string
          created_at?: string
          description?: string
          duration_sec?: number
          gloss?: string
          id?: string
          label?: string
          motion_parameters?: Json
          movement_phases?: Json
          region_id?: string | null
          source_attribution?: string
          updated_at?: string
          usage_notes?: string | null
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "vocabulary_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vocabulary_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      vocabulary_relations: {
        Row: {
          relation_type: string
          relevance_weight: number
          source_vocabulary_id: string
          target_vocabulary_id: string
        }
        Insert: {
          relation_type?: string
          relevance_weight?: number
          source_vocabulary_id: string
          target_vocabulary_id: string
        }
        Update: {
          relation_type?: string
          relevance_weight?: number
          source_vocabulary_id?: string
          target_vocabulary_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vocabulary_relations_source_vocabulary_id_fkey"
            columns: ["source_vocabulary_id"]
            isOneToOne: false
            referencedRelation: "vocabulary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vocabulary_relations_target_vocabulary_id_fkey"
            columns: ["target_vocabulary_id"]
            isOneToOne: false
            referencedRelation: "vocabulary"
            referencedColumns: ["id"]
          },
        ]
      }
      vocabulary_review_schedule: {
        Row: {
          completed_reviews: number
          ease_factor: number
          id: string
          last_feedback_summary: string | null
          last_review_at: string | null
          next_review_at: string
          recommendation_reason: string | null
          review_interval_days: number
          user_id: string
          vocabulary_id: string
        }
        Insert: {
          completed_reviews?: number
          ease_factor?: number
          id?: string
          last_feedback_summary?: string | null
          last_review_at?: string | null
          next_review_at?: string
          recommendation_reason?: string | null
          review_interval_days?: number
          user_id: string
          vocabulary_id: string
        }
        Update: {
          completed_reviews?: number
          ease_factor?: number
          id?: string
          last_feedback_summary?: string | null
          last_review_at?: string | null
          next_review_at?: string
          recommendation_reason?: string | null
          review_interval_days?: number
          user_id?: string
          vocabulary_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vocabulary_review_schedule_vocabulary_id_fkey"
            columns: ["vocabulary_id"]
            isOneToOne: false
            referencedRelation: "vocabulary"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      join_room_by_code: {
        Args: {
          p_display_name?: string
          p_role_label?: string
          p_room_code: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
