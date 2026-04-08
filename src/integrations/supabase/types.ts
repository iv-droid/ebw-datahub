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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      access_requests: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
        }
        Relationships: []
      }
      accountability_messages: {
        Row: {
          content: string
          created_at: string
          frequency: string
          id: string
          persona: string
          read_at: string | null
          sent_at: string
          subject: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          frequency: string
          id?: string
          persona: string
          read_at?: string | null
          sent_at?: string
          subject: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          frequency?: string
          id?: string
          persona?: string
          read_at?: string | null
          sent_at?: string
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      accountability_preferences: {
        Row: {
          created_at: string
          email_frequency: string
          id: string
          is_active: boolean
          last_email_sent_at: string | null
          preferred_hour: number | null
          receive_from_iv: boolean
          receive_from_mentor_iv: boolean
          receive_from_pam: boolean
          referral_goals_membership_price: number | null
          referral_goals_monthly: number | null
          referral_goals_updated_at: string | null
          reminder_accountability: boolean
          reminder_events: boolean
          reminder_goals: boolean
          reminder_motivation: boolean
          reminder_progress: boolean
          reminder_projects: boolean
          timezone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email_frequency?: string
          id?: string
          is_active?: boolean
          last_email_sent_at?: string | null
          preferred_hour?: number | null
          receive_from_iv?: boolean
          receive_from_mentor_iv?: boolean
          receive_from_pam?: boolean
          referral_goals_membership_price?: number | null
          referral_goals_monthly?: number | null
          referral_goals_updated_at?: string | null
          reminder_accountability?: boolean
          reminder_events?: boolean
          reminder_goals?: boolean
          reminder_motivation?: boolean
          reminder_progress?: boolean
          reminder_projects?: boolean
          timezone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_frequency?: string
          id?: string
          is_active?: boolean
          last_email_sent_at?: string | null
          preferred_hour?: number | null
          receive_from_iv?: boolean
          receive_from_mentor_iv?: boolean
          receive_from_pam?: boolean
          referral_goals_membership_price?: number | null
          referral_goals_monthly?: number | null
          referral_goals_updated_at?: string | null
          reminder_accountability?: boolean
          reminder_events?: boolean
          reminder_goals?: boolean
          reminder_motivation?: boolean
          reminder_progress?: boolean
          reminder_projects?: boolean
          timezone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      affiliate_api_events: {
        Row: {
          api_key_id: string | null
          created_at: string
          event_type: string
          id: string
          ip_hash: string | null
          metadata: Json | null
          source_domain: string | null
          user_id: string
          visitor_id: string | null
        }
        Insert: {
          api_key_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          ip_hash?: string | null
          metadata?: Json | null
          source_domain?: string | null
          user_id: string
          visitor_id?: string | null
        }
        Update: {
          api_key_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          ip_hash?: string | null
          metadata?: Json | null
          source_domain?: string | null
          user_id?: string
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_api_events_api_key_id_fkey"
            columns: ["api_key_id"]
            isOneToOne: false
            referencedRelation: "affiliate_api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_api_keys: {
        Row: {
          allowed_domains: string[] | null
          api_key: string
          api_key_prefix: string
          created_at: string
          id: string
          is_active: boolean | null
          last_used_at: string | null
          name: string
          permissions: Json | null
          rate_limit_per_hour: number | null
          total_requests: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          allowed_domains?: string[] | null
          api_key: string
          api_key_prefix: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_used_at?: string | null
          name?: string
          permissions?: Json | null
          rate_limit_per_hour?: number | null
          total_requests?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          allowed_domains?: string[] | null
          api_key?: string
          api_key_prefix?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_used_at?: string | null
          name?: string
          permissions?: Json | null
          rate_limit_per_hour?: number | null
          total_requests?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      agent_conversations: {
        Row: {
          content: string
          created_at: string
          id: string
          latency_ms: number | null
          message_index: number
          role: string
          session_id: string
          tokens_used: number | null
          user_id: string
          voice_duration_seconds: number | null
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          latency_ms?: number | null
          message_index?: number
          role: string
          session_id: string
          tokens_used?: number | null
          user_id: string
          voice_duration_seconds?: number | null
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          latency_ms?: number | null
          message_index?: number
          role?: string
          session_id?: string
          tokens_used?: number | null
          user_id?: string
          voice_duration_seconds?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_conversations_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "agent_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_routing_log: {
        Row: {
          created_at: string
          from_agent: string
          from_session_id: string | null
          id: string
          routing_reason: string | null
          to_agent: string
          to_session_id: string | null
          user_accepted: boolean | null
          user_id: string
        }
        Insert: {
          created_at?: string
          from_agent: string
          from_session_id?: string | null
          id?: string
          routing_reason?: string | null
          to_agent: string
          to_session_id?: string | null
          user_accepted?: boolean | null
          user_id: string
        }
        Update: {
          created_at?: string
          from_agent?: string
          from_session_id?: string | null
          id?: string
          routing_reason?: string | null
          to_agent?: string
          to_session_id?: string | null
          user_accepted?: boolean | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_routing_log_from_session_id_fkey"
            columns: ["from_session_id"]
            isOneToOne: false
            referencedRelation: "agent_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_routing_log_to_session_id_fkey"
            columns: ["to_session_id"]
            isOneToOne: false
            referencedRelation: "agent_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_sessions: {
        Row: {
          agent_type: string
          created_at: string
          credits_consumed: number | null
          duration_seconds: number | null
          ended_at: string | null
          id: string
          metadata: Json | null
          routed_from_agent: string | null
          routed_to_agent: string | null
          session_mode: string
          session_outcome: string | null
          started_at: string
          total_agent_messages: number | null
          total_user_messages: number | null
          user_id: string
        }
        Insert: {
          agent_type: string
          created_at?: string
          credits_consumed?: number | null
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          metadata?: Json | null
          routed_from_agent?: string | null
          routed_to_agent?: string | null
          session_mode?: string
          session_outcome?: string | null
          started_at?: string
          total_agent_messages?: number | null
          total_user_messages?: number | null
          user_id: string
        }
        Update: {
          agent_type?: string
          created_at?: string
          credits_consumed?: number | null
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          metadata?: Json | null
          routed_from_agent?: string | null
          routed_to_agent?: string | null
          session_mode?: string
          session_outcome?: string | null
          started_at?: string
          total_agent_messages?: number | null
          total_user_messages?: number | null
          user_id?: string
        }
        Relationships: []
      }
      analysis_artifacts: {
        Row: {
          actor_user_id: string | null
          analysis_completed_at: string | null
          artifact_type: string
          cfo_readout: Json | null
          created_at: string
          created_by_agent: string | null
          current_state: Json | null
          executive_summary: Json | null
          gap_analysis: Json | null
          id: string
          recommendations: Json | null
          status: string
          title: string
          updated_at: string
          uploaded_files: Json | null
          user_id: string
        }
        Insert: {
          actor_user_id?: string | null
          analysis_completed_at?: string | null
          artifact_type?: string
          cfo_readout?: Json | null
          created_at?: string
          created_by_agent?: string | null
          current_state?: Json | null
          executive_summary?: Json | null
          gap_analysis?: Json | null
          id?: string
          recommendations?: Json | null
          status?: string
          title: string
          updated_at?: string
          uploaded_files?: Json | null
          user_id: string
        }
        Update: {
          actor_user_id?: string | null
          analysis_completed_at?: string | null
          artifact_type?: string
          cfo_readout?: Json | null
          created_at?: string
          created_by_agent?: string | null
          current_state?: Json | null
          executive_summary?: Json | null
          gap_analysis?: Json | null
          id?: string
          recommendations?: Json | null
          status?: string
          title?: string
          updated_at?: string
          uploaded_files?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      assessment_data: {
        Row: {
          access_level_score: number | null
          action_items: string[] | null
          business_description: string | null
          business_development_score: number | null
          business_name: string | null
          coachability_score: number | null
          completed_at: string | null
          created_at: string | null
          current_state_score: number | null
          deal_maker_score: number | null
          funding_readiness_score: number | null
          goals_12_months: string | null
          goals_5_years: string | null
          growth_areas: string[] | null
          headline: string | null
          id: string
          industry: string | null
          legacy_statement: string | null
          location: string | null
          overall_score: number | null
          parsed_at: string | null
          pdf_filename: string | null
          pdf_url: string | null
          prior_raise: string | null
          progress_percentage: number | null
          raising_amount: string | null
          raw_data: Json | null
          reviewed_at: string | null
          reviewed_badge_level: string | null
          reviewed_belt_color: string | null
          reviewed_by: string | null
          reviewed_notes: string | null
          reviewed_prior_experience_level: string | null
          reviewed_status_source: string | null
          source: string
          status: string | null
          strengths: string[] | null
          target_revenue: string | null
          target_timeline: string | null
          the_one: string | null
          updated_at: string | null
          user_id: string
          verification_status: string
          vision: string | null
          vision_score: number | null
          website_url: string | null
        }
        Insert: {
          access_level_score?: number | null
          action_items?: string[] | null
          business_description?: string | null
          business_development_score?: number | null
          business_name?: string | null
          coachability_score?: number | null
          completed_at?: string | null
          created_at?: string | null
          current_state_score?: number | null
          deal_maker_score?: number | null
          funding_readiness_score?: number | null
          goals_12_months?: string | null
          goals_5_years?: string | null
          growth_areas?: string[] | null
          headline?: string | null
          id?: string
          industry?: string | null
          legacy_statement?: string | null
          location?: string | null
          overall_score?: number | null
          parsed_at?: string | null
          pdf_filename?: string | null
          pdf_url?: string | null
          prior_raise?: string | null
          progress_percentage?: number | null
          raising_amount?: string | null
          raw_data?: Json | null
          reviewed_at?: string | null
          reviewed_badge_level?: string | null
          reviewed_belt_color?: string | null
          reviewed_by?: string | null
          reviewed_notes?: string | null
          reviewed_prior_experience_level?: string | null
          reviewed_status_source?: string | null
          source?: string
          status?: string | null
          strengths?: string[] | null
          target_revenue?: string | null
          target_timeline?: string | null
          the_one?: string | null
          updated_at?: string | null
          user_id: string
          verification_status?: string
          vision?: string | null
          vision_score?: number | null
          website_url?: string | null
        }
        Update: {
          access_level_score?: number | null
          action_items?: string[] | null
          business_description?: string | null
          business_development_score?: number | null
          business_name?: string | null
          coachability_score?: number | null
          completed_at?: string | null
          created_at?: string | null
          current_state_score?: number | null
          deal_maker_score?: number | null
          funding_readiness_score?: number | null
          goals_12_months?: string | null
          goals_5_years?: string | null
          growth_areas?: string[] | null
          headline?: string | null
          id?: string
          industry?: string | null
          legacy_statement?: string | null
          location?: string | null
          overall_score?: number | null
          parsed_at?: string | null
          pdf_filename?: string | null
          pdf_url?: string | null
          prior_raise?: string | null
          progress_percentage?: number | null
          raising_amount?: string | null
          raw_data?: Json | null
          reviewed_at?: string | null
          reviewed_badge_level?: string | null
          reviewed_belt_color?: string | null
          reviewed_by?: string | null
          reviewed_notes?: string | null
          reviewed_prior_experience_level?: string | null
          reviewed_status_source?: string | null
          source?: string
          status?: string | null
          strengths?: string[] | null
          target_revenue?: string | null
          target_timeline?: string | null
          the_one?: string | null
          updated_at?: string | null
          user_id?: string
          verification_status?: string
          vision?: string | null
          vision_score?: number | null
          website_url?: string | null
        }
        Relationships: []
      }
      assessment_responses: {
        Row: {
          assessment_id: string
          completed_at: string | null
          created_at: string
          id: string
          organization_id: string
          responses: Json
          score: number | null
          user_id: string | null
        }
        Insert: {
          assessment_id: string
          completed_at?: string | null
          created_at?: string
          id?: string
          organization_id: string
          responses?: Json
          score?: number | null
          user_id?: string | null
        }
        Update: {
          assessment_id?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          organization_id?: string
          responses?: Json
          score?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assessment_responses_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_responses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      assessments: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          questions: Json
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          questions?: Json
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          questions?: Json
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      auth_activity_log: {
        Row: {
          auth_provider: string | null
          created_at: string
          email: string | null
          event_type: string
          full_name: string | null
          id: string
          session_id: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth_provider?: string | null
          created_at?: string
          email?: string | null
          event_type?: string
          full_name?: string | null
          id?: string
          session_id?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth_provider?: string | null
          created_at?: string
          email?: string | null
          event_type?: string
          full_name?: string | null
          id?: string
          session_id?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      business_config: {
        Row: {
          assessment_id: string | null
          banxx_rules: Json | null
          business_name: string
          business_stage: string | null
          business_type: string
          cash_on_hand: number
          cost_drivers: Json | null
          created_at: string | null
          current_burn_rate: number | null
          current_customers: number | null
          current_revenue: number | null
          current_runway_months: number | null
          default_assumptions: Json | null
          growth_goals: Json | null
          id: string
          internal_visibility: Json | null
          is_active: boolean | null
          is_internal: boolean | null
          is_primary: boolean | null
          kpi_preferences: string[] | null
          model_mode: string | null
          org_id: string | null
          revenue_model: string | null
          revenue_streams: Json | null
          target_revenue: number | null
          target_timeline: string | null
          updated_at: string | null
          user_id: string
          virality_model: Json | null
        }
        Insert: {
          assessment_id?: string | null
          banxx_rules?: Json | null
          business_name: string
          business_stage?: string | null
          business_type: string
          cash_on_hand?: number
          cost_drivers?: Json | null
          created_at?: string | null
          current_burn_rate?: number | null
          current_customers?: number | null
          current_revenue?: number | null
          current_runway_months?: number | null
          default_assumptions?: Json | null
          growth_goals?: Json | null
          id?: string
          internal_visibility?: Json | null
          is_active?: boolean | null
          is_internal?: boolean | null
          is_primary?: boolean | null
          kpi_preferences?: string[] | null
          model_mode?: string | null
          org_id?: string | null
          revenue_model?: string | null
          revenue_streams?: Json | null
          target_revenue?: number | null
          target_timeline?: string | null
          updated_at?: string | null
          user_id: string
          virality_model?: Json | null
        }
        Update: {
          assessment_id?: string | null
          banxx_rules?: Json | null
          business_name?: string
          business_stage?: string | null
          business_type?: string
          cash_on_hand?: number
          cost_drivers?: Json | null
          created_at?: string | null
          current_burn_rate?: number | null
          current_customers?: number | null
          current_revenue?: number | null
          current_runway_months?: number | null
          default_assumptions?: Json | null
          growth_goals?: Json | null
          id?: string
          internal_visibility?: Json | null
          is_active?: boolean | null
          is_internal?: boolean | null
          is_primary?: boolean | null
          kpi_preferences?: string[] | null
          model_mode?: string | null
          org_id?: string | null
          revenue_model?: string | null
          revenue_streams?: Json | null
          target_revenue?: number | null
          target_timeline?: string | null
          updated_at?: string | null
          user_id?: string
          virality_model?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "business_config_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessment_data"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_config_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      checkin_schedules: {
        Row: {
          consent_given: boolean | null
          consent_given_at: string | null
          created_at: string
          frequency: string
          goal_id: string | null
          id: string
          is_active: boolean | null
          last_checkin_at: string | null
          next_checkin_at: string | null
          preferred_day: string | null
          preferred_time: string | null
          timezone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          consent_given?: boolean | null
          consent_given_at?: string | null
          created_at?: string
          frequency?: string
          goal_id?: string | null
          id?: string
          is_active?: boolean | null
          last_checkin_at?: string | null
          next_checkin_at?: string | null
          preferred_day?: string | null
          preferred_time?: string | null
          timezone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          consent_given?: boolean | null
          consent_given_at?: string | null
          created_at?: string
          frequency?: string
          goal_id?: string | null
          id?: string
          is_active?: boolean | null
          last_checkin_at?: string | null
          next_checkin_at?: string | null
          preferred_day?: string | null
          preferred_time?: string | null
          timezone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "checkin_schedules_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "user_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      community_feedback: {
        Row: {
          admin_notes: string | null
          created_at: string
          description: string
          feedback_type: string
          id: string
          metadata: Json | null
          page_url: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          severity: string | null
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          description: string
          feedback_type: string
          id?: string
          metadata?: Json | null
          page_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string | null
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          description?: string
          feedback_type?: string
          id?: string
          metadata?: Json | null
          page_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string | null
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      community_reviews: {
        Row: {
          additional_comments: string | null
          area_of_improvement: string | null
          company_name: string
          company_type: string | null
          created_at: string | null
          display_name: string | null
          experience_context: string | null
          id: string
          is_anonymous: boolean | null
          moderated_at: string | null
          moderated_by: string | null
          moderation_notes: string | null
          overall_rating: number
          positive_highlight: string | null
          rating_reason: string | null
          status: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          additional_comments?: string | null
          area_of_improvement?: string | null
          company_name: string
          company_type?: string | null
          created_at?: string | null
          display_name?: string | null
          experience_context?: string | null
          id?: string
          is_anonymous?: boolean | null
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          overall_rating: number
          positive_highlight?: string | null
          rating_reason?: string | null
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          additional_comments?: string | null
          area_of_improvement?: string | null
          company_name?: string
          company_type?: string | null
          created_at?: string | null
          display_name?: string | null
          experience_context?: string | null
          id?: string
          is_anonymous?: boolean | null
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          overall_rating?: number
          positive_highlight?: string | null
          rating_reason?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      community_voices: {
        Row: {
          category: string | null
          created_at: string
          display_name: string | null
          id: string
          is_approved: boolean | null
          is_featured: boolean | null
          message: string
          moderated_at: string | null
          moderated_by: string | null
          user_id: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          is_approved?: boolean | null
          is_featured?: boolean | null
          message: string
          moderated_at?: string | null
          moderated_by?: string | null
          user_id?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          is_approved?: boolean | null
          is_featured?: boolean | null
          message?: string
          moderated_at?: string | null
          moderated_by?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      config_audit_log: {
        Row: {
          change_reason: string | null
          changed_by: string
          config_key: string
          created_at: string
          id: string
          new_value: Json | null
          old_value: Json | null
        }
        Insert: {
          change_reason?: string | null
          changed_by: string
          config_key: string
          created_at?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
        }
        Update: {
          change_reason?: string | null
          changed_by?: string
          config_key?: string
          created_at?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
        }
        Relationships: []
      }
      connection_requests: {
        Row: {
          created_at: string | null
          ebw_escalated: boolean | null
          escalated_at: string | null
          escalation_reason: string | null
          expires_at: string | null
          id: string
          is_encrypted: boolean | null
          message: string | null
          receiver_id: string
          receiver_revealed: boolean | null
          responded_at: string | null
          sender_id: string
          sender_revealed: boolean | null
          status: Database["public"]["Enums"]["connection_status"] | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          ebw_escalated?: boolean | null
          escalated_at?: string | null
          escalation_reason?: string | null
          expires_at?: string | null
          id?: string
          is_encrypted?: boolean | null
          message?: string | null
          receiver_id: string
          receiver_revealed?: boolean | null
          responded_at?: string | null
          sender_id: string
          sender_revealed?: boolean | null
          status?: Database["public"]["Enums"]["connection_status"] | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          ebw_escalated?: boolean | null
          escalated_at?: string | null
          escalation_reason?: string | null
          expires_at?: string | null
          id?: string
          is_encrypted?: boolean | null
          message?: string | null
          receiver_id?: string
          receiver_revealed?: boolean | null
          responded_at?: string | null
          sender_id?: string
          sender_revealed?: boolean | null
          status?: Database["public"]["Enums"]["connection_status"] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      daily_metrics: {
        Row: {
          active_subscribers: number | null
          arpu_cents: number | null
          assessments_completed: number | null
          churn_count: number | null
          created_at: string
          credits_awarded: number | null
          credits_spent: number | null
          date: string
          gross_margin_pct: number | null
          id: string
          mrr_cents: number | null
          new_referrals: number | null
          new_subscriptions: number | null
          new_users: number | null
          referral_clicks: number | null
          revenue_cents: number | null
          total_credit_liability: number | null
          total_credits_circulating: number | null
          total_referrals: number | null
          total_users: number | null
          updated_at: string
        }
        Insert: {
          active_subscribers?: number | null
          arpu_cents?: number | null
          assessments_completed?: number | null
          churn_count?: number | null
          created_at?: string
          credits_awarded?: number | null
          credits_spent?: number | null
          date: string
          gross_margin_pct?: number | null
          id?: string
          mrr_cents?: number | null
          new_referrals?: number | null
          new_subscriptions?: number | null
          new_users?: number | null
          referral_clicks?: number | null
          revenue_cents?: number | null
          total_credit_liability?: number | null
          total_credits_circulating?: number | null
          total_referrals?: number | null
          total_users?: number | null
          updated_at?: string
        }
        Update: {
          active_subscribers?: number | null
          arpu_cents?: number | null
          assessments_completed?: number | null
          churn_count?: number | null
          created_at?: string
          credits_awarded?: number | null
          credits_spent?: number | null
          date?: string
          gross_margin_pct?: number | null
          id?: string
          mrr_cents?: number | null
          new_referrals?: number | null
          new_subscriptions?: number | null
          new_users?: number | null
          referral_clicks?: number | null
          revenue_cents?: number | null
          total_credit_liability?: number | null
          total_credits_circulating?: number | null
          total_referrals?: number | null
          total_users?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      daily_recommendations: {
        Row: {
          created_at: string
          cta_action: Json | null
          cta_label: string
          date_for: string
          id: string
          is_seeded: boolean
          match_score: number | null
          matched_user_id: string | null
          priority: number
          recommendation_type: Database["public"]["Enums"]["recommendation_type"]
          source_agent: string | null
          source_run_id: string | null
          status: string
          title: string
          user_id: string
          why: string | null
        }
        Insert: {
          created_at?: string
          cta_action?: Json | null
          cta_label?: string
          date_for?: string
          id?: string
          is_seeded?: boolean
          match_score?: number | null
          matched_user_id?: string | null
          priority?: number
          recommendation_type?: Database["public"]["Enums"]["recommendation_type"]
          source_agent?: string | null
          source_run_id?: string | null
          status?: string
          title: string
          user_id: string
          why?: string | null
        }
        Update: {
          created_at?: string
          cta_action?: Json | null
          cta_label?: string
          date_for?: string
          id?: string
          is_seeded?: boolean
          match_score?: number | null
          matched_user_id?: string | null
          priority?: number
          recommendation_type?: Database["public"]["Enums"]["recommendation_type"]
          source_agent?: string | null
          source_run_id?: string | null
          status?: string
          title?: string
          user_id?: string
          why?: string | null
        }
        Relationships: []
      }
      daily_recommendations_backup_seeded: {
        Row: {
          created_at: string | null
          cta_action: Json | null
          cta_label: string | null
          date_for: string | null
          id: string | null
          is_seeded: boolean | null
          match_score: number | null
          matched_user_id: string | null
          priority: number | null
          recommendation_type:
            | Database["public"]["Enums"]["recommendation_type"]
            | null
          source_agent: string | null
          source_run_id: string | null
          status: string | null
          title: string | null
          user_id: string | null
          why: string | null
        }
        Insert: {
          created_at?: string | null
          cta_action?: Json | null
          cta_label?: string | null
          date_for?: string | null
          id?: string | null
          is_seeded?: boolean | null
          match_score?: number | null
          matched_user_id?: string | null
          priority?: number | null
          recommendation_type?:
            | Database["public"]["Enums"]["recommendation_type"]
            | null
          source_agent?: string | null
          source_run_id?: string | null
          status?: string | null
          title?: string | null
          user_id?: string | null
          why?: string | null
        }
        Update: {
          created_at?: string | null
          cta_action?: Json | null
          cta_label?: string | null
          date_for?: string | null
          id?: string | null
          is_seeded?: boolean | null
          match_score?: number | null
          matched_user_id?: string | null
          priority?: number | null
          recommendation_type?:
            | Database["public"]["Enums"]["recommendation_type"]
            | null
          source_agent?: string | null
          source_run_id?: string | null
          status?: string | null
          title?: string | null
          user_id?: string | null
          why?: string | null
        }
        Relationships: []
      }
      daily_recommendations_preserved_agent: {
        Row: {
          created_at: string | null
          cta_action: Json | null
          cta_label: string | null
          date_for: string | null
          id: string | null
          is_seeded: boolean | null
          match_score: number | null
          matched_user_id: string | null
          priority: number | null
          recommendation_type:
            | Database["public"]["Enums"]["recommendation_type"]
            | null
          source_agent: string | null
          source_run_id: string | null
          status: string | null
          title: string | null
          user_id: string | null
          why: string | null
        }
        Insert: {
          created_at?: string | null
          cta_action?: Json | null
          cta_label?: string | null
          date_for?: string | null
          id?: string | null
          is_seeded?: boolean | null
          match_score?: number | null
          matched_user_id?: string | null
          priority?: number | null
          recommendation_type?:
            | Database["public"]["Enums"]["recommendation_type"]
            | null
          source_agent?: string | null
          source_run_id?: string | null
          status?: string | null
          title?: string | null
          user_id?: string | null
          why?: string | null
        }
        Update: {
          created_at?: string | null
          cta_action?: Json | null
          cta_label?: string | null
          date_for?: string | null
          id?: string | null
          is_seeded?: boolean | null
          match_score?: number | null
          matched_user_id?: string | null
          priority?: number | null
          recommendation_type?:
            | Database["public"]["Enums"]["recommendation_type"]
            | null
          source_agent?: string | null
          source_run_id?: string | null
          status?: string | null
          title?: string | null
          user_id?: string | null
          why?: string | null
        }
        Relationships: []
      }
      daily_recommendations_preserved_organic: {
        Row: {
          created_at: string | null
          cta_action: Json | null
          cta_label: string | null
          date_for: string | null
          id: string | null
          is_seeded: boolean | null
          match_score: number | null
          matched_user_id: string | null
          priority: number | null
          recommendation_type:
            | Database["public"]["Enums"]["recommendation_type"]
            | null
          source_agent: string | null
          source_run_id: string | null
          status: string | null
          title: string | null
          user_id: string | null
          why: string | null
        }
        Insert: {
          created_at?: string | null
          cta_action?: Json | null
          cta_label?: string | null
          date_for?: string | null
          id?: string | null
          is_seeded?: boolean | null
          match_score?: number | null
          matched_user_id?: string | null
          priority?: number | null
          recommendation_type?:
            | Database["public"]["Enums"]["recommendation_type"]
            | null
          source_agent?: string | null
          source_run_id?: string | null
          status?: string | null
          title?: string | null
          user_id?: string | null
          why?: string | null
        }
        Update: {
          created_at?: string | null
          cta_action?: Json | null
          cta_label?: string | null
          date_for?: string | null
          id?: string | null
          is_seeded?: boolean | null
          match_score?: number | null
          matched_user_id?: string | null
          priority?: number | null
          recommendation_type?:
            | Database["public"]["Enums"]["recommendation_type"]
            | null
          source_agent?: string | null
          source_run_id?: string | null
          status?: string | null
          title?: string | null
          user_id?: string | null
          why?: string | null
        }
        Relationships: []
      }
      earnings_plans: {
        Row: {
          action_items: Json | null
          biggest_bottleneck: string | null
          completed_at: string | null
          created_at: string
          current_monthly_revenue: number | null
          current_price: number | null
          current_product: string | null
          fastest_path_target: string | null
          id: string
          lead_source: string | null
          next_step_now: string | null
          plan_duration_days: number | null
          plan_name: string
          primary_earnings_lever: string | null
          recommended_agent_sequence: Json | null
          secondary_earnings_lever: string | null
          session_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          action_items?: Json | null
          biggest_bottleneck?: string | null
          completed_at?: string | null
          created_at?: string
          current_monthly_revenue?: number | null
          current_price?: number | null
          current_product?: string | null
          fastest_path_target?: string | null
          id?: string
          lead_source?: string | null
          next_step_now?: string | null
          plan_duration_days?: number | null
          plan_name?: string
          primary_earnings_lever?: string | null
          recommended_agent_sequence?: Json | null
          secondary_earnings_lever?: string | null
          session_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_items?: Json | null
          biggest_bottleneck?: string | null
          completed_at?: string | null
          created_at?: string
          current_monthly_revenue?: number | null
          current_price?: number | null
          current_product?: string | null
          fastest_path_target?: string | null
          id?: string
          lead_source?: string | null
          next_step_now?: string | null
          plan_duration_days?: number | null
          plan_name?: string
          primary_earnings_lever?: string | null
          recommended_agent_sequence?: Json | null
          secondary_earnings_lever?: string | null
          session_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "earnings_plans_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "agent_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      ebw_facilitation_queue: {
        Row: {
          assigned_to: string | null
          connection_request_id: string | null
          created_at: string | null
          id: string
          notes: string | null
          priority: string | null
          resolution_notes: string | null
          resolved: boolean | null
          resolved_at: string | null
          trigger_reason: string | null
          updated_at: string | null
        }
        Insert: {
          assigned_to?: string | null
          connection_request_id?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          priority?: string | null
          resolution_notes?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          trigger_reason?: string | null
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          connection_request_id?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          priority?: string | null
          resolution_notes?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          trigger_reason?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ebw_facilitation_queue_connection_request_id_fkey"
            columns: ["connection_request_id"]
            isOneToOne: false
            referencedRelation: "connection_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      ecosystem_config: {
        Row: {
          category: string
          config_key: string
          config_value: Json
          created_at: string
          description: string | null
          id: string
          last_updated_by: string | null
          updated_at: string
        }
        Insert: {
          category?: string
          config_key: string
          config_value?: Json
          created_at?: string
          description?: string | null
          id?: string
          last_updated_by?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          config_key?: string
          config_value?: Json
          created_at?: string
          description?: string | null
          id?: string
          last_updated_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      executive_reports: {
        Row: {
          actions: Json | null
          board_narrative: string | null
          business_config_id: string | null
          created_at: string | null
          headline: string | null
          highlights: Json | null
          id: string
          investor_narrative: string | null
          metadata: Json | null
          narrative: string | null
          org_id: string | null
          report_period: string | null
          report_type: string
          risks: Json | null
          scenario_id: string | null
          session_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          actions?: Json | null
          board_narrative?: string | null
          business_config_id?: string | null
          created_at?: string | null
          headline?: string | null
          highlights?: Json | null
          id?: string
          investor_narrative?: string | null
          metadata?: Json | null
          narrative?: string | null
          org_id?: string | null
          report_period?: string | null
          report_type: string
          risks?: Json | null
          scenario_id?: string | null
          session_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          actions?: Json | null
          board_narrative?: string | null
          business_config_id?: string | null
          created_at?: string | null
          headline?: string | null
          highlights?: Json | null
          id?: string
          investor_narrative?: string | null
          metadata?: Json | null
          narrative?: string | null
          org_id?: string | null
          report_period?: string | null
          report_type?: string
          risks?: Json | null
          scenario_id?: string | null
          session_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "executive_reports_business_config_id_fkey"
            columns: ["business_config_id"]
            isOneToOne: false
            referencedRelation: "business_config"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "executive_reports_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "executive_reports_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: false
            referencedRelation: "financial_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "executive_reports_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "agent_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      expert_clients: {
        Row: {
          client_email: string
          client_name: string | null
          client_user_id: string | null
          created_at: string
          expert_id: string
          expert_user_id: string
          id: string
          last_reminder_sent_at: string | null
          next_payment_due: string | null
          payment_status: string | null
          total_reminders_sent: number | null
          updated_at: string
        }
        Insert: {
          client_email: string
          client_name?: string | null
          client_user_id?: string | null
          created_at?: string
          expert_id: string
          expert_user_id: string
          id?: string
          last_reminder_sent_at?: string | null
          next_payment_due?: string | null
          payment_status?: string | null
          total_reminders_sent?: number | null
          updated_at?: string
        }
        Update: {
          client_email?: string
          client_name?: string | null
          client_user_id?: string | null
          created_at?: string
          expert_id?: string
          expert_user_id?: string
          id?: string
          last_reminder_sent_at?: string | null
          next_payment_due?: string | null
          payment_status?: string | null
          total_reminders_sent?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "expert_clients_expert_id_fkey"
            columns: ["expert_id"]
            isOneToOne: false
            referencedRelation: "experts"
            referencedColumns: ["id"]
          },
        ]
      }
      expert_packages: {
        Row: {
          created_at: string
          expert_id: string
          id: string
          is_active: boolean | null
          package_description: string | null
          package_name: string
          package_price: number
          session_count: number
          session_duration_minutes: number
          stripe_price_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          expert_id: string
          id?: string
          is_active?: boolean | null
          package_description?: string | null
          package_name: string
          package_price: number
          session_count?: number
          session_duration_minutes?: number
          stripe_price_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expert_id?: string
          id?: string
          is_active?: boolean | null
          package_description?: string | null
          package_name?: string
          package_price?: number
          session_count?: number
          session_duration_minutes?: number
          stripe_price_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expert_packages_expert_id_fkey"
            columns: ["expert_id"]
            isOneToOne: false
            referencedRelation: "experts"
            referencedColumns: ["id"]
          },
        ]
      }
      expert_reminder_configs: {
        Row: {
          auto_send: boolean | null
          created_at: string
          custom_message: string | null
          days_before_due: number | null
          expert_id: string
          id: string
          is_active: boolean | null
          reminder_frequency: string
          updated_at: string
          user_id: string
        }
        Insert: {
          auto_send?: boolean | null
          created_at?: string
          custom_message?: string | null
          days_before_due?: number | null
          expert_id: string
          id?: string
          is_active?: boolean | null
          reminder_frequency?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_send?: boolean | null
          created_at?: string
          custom_message?: string | null
          days_before_due?: number | null
          expert_id?: string
          id?: string
          is_active?: boolean | null
          reminder_frequency?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expert_reminder_configs_expert_id_fkey"
            columns: ["expert_id"]
            isOneToOne: true
            referencedRelation: "experts"
            referencedColumns: ["id"]
          },
        ]
      }
      experts: {
        Row: {
          accepts_banxx: boolean | null
          affiliate_code: string | null
          badge_image_url: string | null
          badge_level: string | null
          banxx_only_rate: number | null
          belt_color: string | null
          bio: string | null
          calendar_enabled: boolean | null
          case_studies: Json | null
          certification_status: string | null
          company: string | null
          created_at: string | null
          credentials: string[] | null
          default_session_duration: number | null
          email: string | null
          expertise: string[] | null
          facebook_url: string | null
          featured_work: Json | null
          has_existing_website: boolean | null
          hosting_preference_set_at: string | null
          hourly_rate: number | null
          id: string
          image_url: string | null
          industry: string | null
          instagram_url: string | null
          is_ambassador: boolean | null
          is_available: boolean | null
          linkedin_url: string | null
          listing_preference_set_at: string | null
          location: string | null
          max_banxx_credits: number | null
          name: string
          primary_role: string | null
          rate_currency: string | null
          rating: number | null
          scheduler_handoff_pending: boolean | null
          session_durations: number[] | null
          sessions_completed: number | null
          show_in_ambassador_directory: boolean
          show_pricing: boolean
          stripe_connect_account_id: string | null
          testimonials: Json | null
          title: string | null
          twitter_url: string | null
          updated_at: string | null
          user_id: string | null
          verified_achievements: Json | null
          video_intro_url: string | null
          wants_new_website: boolean | null
          wants_to_host_onetv: boolean | null
          wants_to_list_oneboard: boolean | null
          website_url: string | null
          youtube_url: string | null
        }
        Insert: {
          accepts_banxx?: boolean | null
          affiliate_code?: string | null
          badge_image_url?: string | null
          badge_level?: string | null
          banxx_only_rate?: number | null
          belt_color?: string | null
          bio?: string | null
          calendar_enabled?: boolean | null
          case_studies?: Json | null
          certification_status?: string | null
          company?: string | null
          created_at?: string | null
          credentials?: string[] | null
          default_session_duration?: number | null
          email?: string | null
          expertise?: string[] | null
          facebook_url?: string | null
          featured_work?: Json | null
          has_existing_website?: boolean | null
          hosting_preference_set_at?: string | null
          hourly_rate?: number | null
          id?: string
          image_url?: string | null
          industry?: string | null
          instagram_url?: string | null
          is_ambassador?: boolean | null
          is_available?: boolean | null
          linkedin_url?: string | null
          listing_preference_set_at?: string | null
          location?: string | null
          max_banxx_credits?: number | null
          name: string
          primary_role?: string | null
          rate_currency?: string | null
          rating?: number | null
          scheduler_handoff_pending?: boolean | null
          session_durations?: number[] | null
          sessions_completed?: number | null
          show_in_ambassador_directory?: boolean
          show_pricing?: boolean
          stripe_connect_account_id?: string | null
          testimonials?: Json | null
          title?: string | null
          twitter_url?: string | null
          updated_at?: string | null
          user_id?: string | null
          verified_achievements?: Json | null
          video_intro_url?: string | null
          wants_new_website?: boolean | null
          wants_to_host_onetv?: boolean | null
          wants_to_list_oneboard?: boolean | null
          website_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          accepts_banxx?: boolean | null
          affiliate_code?: string | null
          badge_image_url?: string | null
          badge_level?: string | null
          banxx_only_rate?: number | null
          belt_color?: string | null
          bio?: string | null
          calendar_enabled?: boolean | null
          case_studies?: Json | null
          certification_status?: string | null
          company?: string | null
          created_at?: string | null
          credentials?: string[] | null
          default_session_duration?: number | null
          email?: string | null
          expertise?: string[] | null
          facebook_url?: string | null
          featured_work?: Json | null
          has_existing_website?: boolean | null
          hosting_preference_set_at?: string | null
          hourly_rate?: number | null
          id?: string
          image_url?: string | null
          industry?: string | null
          instagram_url?: string | null
          is_ambassador?: boolean | null
          is_available?: boolean | null
          linkedin_url?: string | null
          listing_preference_set_at?: string | null
          location?: string | null
          max_banxx_credits?: number | null
          name?: string
          primary_role?: string | null
          rate_currency?: string | null
          rating?: number | null
          scheduler_handoff_pending?: boolean | null
          session_durations?: number[] | null
          sessions_completed?: number | null
          show_in_ambassador_directory?: boolean
          show_pricing?: boolean
          stripe_connect_account_id?: string | null
          testimonials?: Json | null
          title?: string | null
          twitter_url?: string | null
          updated_at?: string | null
          user_id?: string | null
          verified_achievements?: Json | null
          video_intro_url?: string | null
          wants_new_website?: boolean | null
          wants_to_host_onetv?: boolean | null
          wants_to_list_oneboard?: boolean | null
          website_url?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      financial_models: {
        Row: {
          actor_user_id: string | null
          arpu: number | null
          assumptions: Json | null
          base_case: Json | null
          break_even_month: number | null
          business_config_id: string | null
          cogs_per_unit: number | null
          confirmed_at: string | null
          created_at: string
          created_by_agent: boolean | null
          created_by_agent_name: string | null
          downside_case: Json | null
          fixed_monthly_expenses: number | null
          id: string
          investor_narrative: string | null
          model_name: string
          model_version: number
          monte_carlo_ranges: Json | null
          monte_carlo_results: Json | null
          monthly_burn: number | null
          parent_scenario_id: string | null
          price_per_unit: number | null
          proforma_data: Json | null
          revenue_type: string | null
          sales_cycle_days: number | null
          scenario_type: string | null
          session_id: string | null
          starting_cash: number | null
          status: string
          units_per_month: number | null
          updated_at: string
          upside_case: Json | null
          user_id: string
          variable_expense_rate: number | null
        }
        Insert: {
          actor_user_id?: string | null
          arpu?: number | null
          assumptions?: Json | null
          base_case?: Json | null
          break_even_month?: number | null
          business_config_id?: string | null
          cogs_per_unit?: number | null
          confirmed_at?: string | null
          created_at?: string
          created_by_agent?: boolean | null
          created_by_agent_name?: string | null
          downside_case?: Json | null
          fixed_monthly_expenses?: number | null
          id?: string
          investor_narrative?: string | null
          model_name: string
          model_version?: number
          monte_carlo_ranges?: Json | null
          monte_carlo_results?: Json | null
          monthly_burn?: number | null
          parent_scenario_id?: string | null
          price_per_unit?: number | null
          proforma_data?: Json | null
          revenue_type?: string | null
          sales_cycle_days?: number | null
          scenario_type?: string | null
          session_id?: string | null
          starting_cash?: number | null
          status?: string
          units_per_month?: number | null
          updated_at?: string
          upside_case?: Json | null
          user_id: string
          variable_expense_rate?: number | null
        }
        Update: {
          actor_user_id?: string | null
          arpu?: number | null
          assumptions?: Json | null
          base_case?: Json | null
          break_even_month?: number | null
          business_config_id?: string | null
          cogs_per_unit?: number | null
          confirmed_at?: string | null
          created_at?: string
          created_by_agent?: boolean | null
          created_by_agent_name?: string | null
          downside_case?: Json | null
          fixed_monthly_expenses?: number | null
          id?: string
          investor_narrative?: string | null
          model_name?: string
          model_version?: number
          monte_carlo_ranges?: Json | null
          monte_carlo_results?: Json | null
          monthly_burn?: number | null
          parent_scenario_id?: string | null
          price_per_unit?: number | null
          proforma_data?: Json | null
          revenue_type?: string | null
          sales_cycle_days?: number | null
          scenario_type?: string | null
          session_id?: string | null
          starting_cash?: number | null
          status?: string
          units_per_month?: number | null
          updated_at?: string
          upside_case?: Json | null
          user_id?: string
          variable_expense_rate?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_models_business_config_id_fkey"
            columns: ["business_config_id"]
            isOneToOne: false
            referencedRelation: "business_config"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_models_parent_scenario_id_fkey"
            columns: ["parent_scenario_id"]
            isOneToOne: false
            referencedRelation: "financial_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_models_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "agent_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      gift_cards: {
        Row: {
          amount_cents: number
          code: string
          created_at: string
          expires_at: string | null
          gift_message: string | null
          id: string
          pack_name: string | null
          purchased_by_email: string | null
          recipient_email: string
          recipient_name: string
          redeemed_at: string | null
          redeemed_by: string | null
          sender_name: string
          status: string
          stripe_session_id: string | null
          updated_at: string
        }
        Insert: {
          amount_cents: number
          code: string
          created_at?: string
          expires_at?: string | null
          gift_message?: string | null
          id?: string
          pack_name?: string | null
          purchased_by_email?: string | null
          recipient_email: string
          recipient_name: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          sender_name: string
          status?: string
          stripe_session_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          code?: string
          created_at?: string
          expires_at?: string | null
          gift_message?: string | null
          id?: string
          pack_name?: string | null
          purchased_by_email?: string | null
          recipient_email?: string
          recipient_name?: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          sender_name?: string
          status?: string
          stripe_session_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      hub_contact_sync_log: {
        Row: {
          api_key_hash: string | null
          contact_count: number | null
          created_at: string
          dedupe_count: number | null
          error_count: number | null
          id: string
          ip_address: string | null
          operation: string
          request_payload: Json | null
          response_summary: Json | null
          source_system: string
          success_count: number | null
        }
        Insert: {
          api_key_hash?: string | null
          contact_count?: number | null
          created_at?: string
          dedupe_count?: number | null
          error_count?: number | null
          id?: string
          ip_address?: string | null
          operation: string
          request_payload?: Json | null
          response_summary?: Json | null
          source_system: string
          success_count?: number | null
        }
        Update: {
          api_key_hash?: string | null
          contact_count?: number | null
          created_at?: string
          dedupe_count?: number | null
          error_count?: number | null
          id?: string
          ip_address?: string | null
          operation?: string
          request_payload?: Json | null
          response_summary?: Json | null
          source_system?: string
          success_count?: number | null
        }
        Relationships: []
      }
      hub_contacts: {
        Row: {
          attributed_code: string | null
          attributed_to: string | null
          check_size_max: number | null
          check_size_min: number | null
          city: string | null
          company: string | null
          contact_category: string | null
          country: string | null
          created_at: string
          dedupe_hash: string | null
          email: string | null
          email_normalized: string | null
          enrichment_attempts: number | null
          enrichment_error: string | null
          external_contact_id: string | null
          firm_name: string | null
          focus_areas: string[] | null
          id: string
          industries: string[] | null
          investment_stages: string[] | null
          latitude: number | null
          linkedin_url: string | null
          longitude: number | null
          metadata: Json | null
          name: string
          notes: string | null
          org_id: string | null
          perplexity_summary: string | null
          phone: string | null
          phone_normalized: string | null
          profile_enriched_at: string | null
          profile_status: string | null
          source: string
          source_record_id: string | null
          source_table: string | null
          state: string | null
          status: string
          sub_categories: string[] | null
          tags: string[] | null
          title: string | null
          type: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          attributed_code?: string | null
          attributed_to?: string | null
          check_size_max?: number | null
          check_size_min?: number | null
          city?: string | null
          company?: string | null
          contact_category?: string | null
          country?: string | null
          created_at?: string
          dedupe_hash?: string | null
          email?: string | null
          email_normalized?: string | null
          enrichment_attempts?: number | null
          enrichment_error?: string | null
          external_contact_id?: string | null
          firm_name?: string | null
          focus_areas?: string[] | null
          id?: string
          industries?: string[] | null
          investment_stages?: string[] | null
          latitude?: number | null
          linkedin_url?: string | null
          longitude?: number | null
          metadata?: Json | null
          name: string
          notes?: string | null
          org_id?: string | null
          perplexity_summary?: string | null
          phone?: string | null
          phone_normalized?: string | null
          profile_enriched_at?: string | null
          profile_status?: string | null
          source?: string
          source_record_id?: string | null
          source_table?: string | null
          state?: string | null
          status?: string
          sub_categories?: string[] | null
          tags?: string[] | null
          title?: string | null
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          attributed_code?: string | null
          attributed_to?: string | null
          check_size_max?: number | null
          check_size_min?: number | null
          city?: string | null
          company?: string | null
          contact_category?: string | null
          country?: string | null
          created_at?: string
          dedupe_hash?: string | null
          email?: string | null
          email_normalized?: string | null
          enrichment_attempts?: number | null
          enrichment_error?: string | null
          external_contact_id?: string | null
          firm_name?: string | null
          focus_areas?: string[] | null
          id?: string
          industries?: string[] | null
          investment_stages?: string[] | null
          latitude?: number | null
          linkedin_url?: string | null
          longitude?: number | null
          metadata?: Json | null
          name?: string
          notes?: string | null
          org_id?: string | null
          perplexity_summary?: string | null
          phone?: string | null
          phone_normalized?: string | null
          profile_enriched_at?: string | null
          profile_status?: string | null
          source?: string
          source_record_id?: string | null
          source_table?: string | null
          state?: string | null
          status?: string
          sub_categories?: string[] | null
          tags?: string[] | null
          title?: string | null
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hub_contacts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      introductions: {
        Row: {
          connected_at: string | null
          created_at: string
          id: string
          intro_reason: string | null
          introduced_by: string | null
          match_score: number | null
          matched_user_id: string
          matched_user_responded_at: string | null
          metadata: Json | null
          source_agent: string | null
          source_run_id: string | null
          status: string
          updated_at: string
          user_id: string
          user_responded_at: string | null
        }
        Insert: {
          connected_at?: string | null
          created_at?: string
          id?: string
          intro_reason?: string | null
          introduced_by?: string | null
          match_score?: number | null
          matched_user_id: string
          matched_user_responded_at?: string | null
          metadata?: Json | null
          source_agent?: string | null
          source_run_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
          user_responded_at?: string | null
        }
        Update: {
          connected_at?: string | null
          created_at?: string
          id?: string
          intro_reason?: string | null
          introduced_by?: string | null
          match_score?: number | null
          matched_user_id?: string
          matched_user_responded_at?: string | null
          metadata?: Json | null
          source_agent?: string | null
          source_run_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          user_responded_at?: string | null
        }
        Relationships: []
      }
      investor_readiness_checklists: {
        Row: {
          created_at: string
          id: string
          last_item_completed: string | null
          last_section_viewed: string | null
          notes: Json | null
          overall_progress: number
          readiness_level: string | null
          section_a: Json
          section_b: Json
          section_c: Json
          section_d: Json
          section_e: Json
          section_f: Json
          section_g: Json
          section_h: Json
          section_i: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_item_completed?: string | null
          last_section_viewed?: string | null
          notes?: Json | null
          overall_progress?: number
          readiness_level?: string | null
          section_a?: Json
          section_b?: Json
          section_c?: Json
          section_d?: Json
          section_e?: Json
          section_f?: Json
          section_g?: Json
          section_h?: Json
          section_i?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_item_completed?: string | null
          last_section_viewed?: string | null
          notes?: Json | null
          overall_progress?: number
          readiness_level?: string | null
          section_a?: Json
          section_b?: Json
          section_c?: Json
          section_d?: Json
          section_e?: Json
          section_f?: Json
          section_g?: Json
          section_h?: Json
          section_i?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      investor_sources: {
        Row: {
          check_size_max: number | null
          check_size_min: number | null
          contact_email: string | null
          contact_phone: string | null
          contact_title: string | null
          created_at: string | null
          data_source: string
          enriched_at: string | null
          firm_location: string | null
          firm_name: string | null
          focus_areas: string[] | null
          id: string
          industries: string[] | null
          innovation_program_name: string | null
          investment_stages:
            | Database["public"]["Enums"]["investment_stage"][]
            | null
          investment_thesis: string | null
          invests_in_underrepresented: boolean | null
          invests_in_women_founders: boolean | null
          linkedin_url: string | null
          name: string
          network_profile_id: string | null
          onboarded_to_network: boolean | null
          outreach_sent: boolean | null
          outreach_sent_at: string | null
          parent_company: string | null
          program_type: string | null
          responded: boolean | null
          scraped_at: string | null
          source_type: Database["public"]["Enums"]["investor_source_type"]
          source_url: string | null
          target_geographies: string[] | null
          updated_at: string | null
          verified: boolean | null
          verified_at: string | null
          website_url: string | null
        }
        Insert: {
          check_size_max?: number | null
          check_size_min?: number | null
          contact_email?: string | null
          contact_phone?: string | null
          contact_title?: string | null
          created_at?: string | null
          data_source: string
          enriched_at?: string | null
          firm_location?: string | null
          firm_name?: string | null
          focus_areas?: string[] | null
          id?: string
          industries?: string[] | null
          innovation_program_name?: string | null
          investment_stages?:
            | Database["public"]["Enums"]["investment_stage"][]
            | null
          investment_thesis?: string | null
          invests_in_underrepresented?: boolean | null
          invests_in_women_founders?: boolean | null
          linkedin_url?: string | null
          name: string
          network_profile_id?: string | null
          onboarded_to_network?: boolean | null
          outreach_sent?: boolean | null
          outreach_sent_at?: string | null
          parent_company?: string | null
          program_type?: string | null
          responded?: boolean | null
          scraped_at?: string | null
          source_type: Database["public"]["Enums"]["investor_source_type"]
          source_url?: string | null
          target_geographies?: string[] | null
          updated_at?: string | null
          verified?: boolean | null
          verified_at?: string | null
          website_url?: string | null
        }
        Update: {
          check_size_max?: number | null
          check_size_min?: number | null
          contact_email?: string | null
          contact_phone?: string | null
          contact_title?: string | null
          created_at?: string | null
          data_source?: string
          enriched_at?: string | null
          firm_location?: string | null
          firm_name?: string | null
          focus_areas?: string[] | null
          id?: string
          industries?: string[] | null
          innovation_program_name?: string | null
          investment_stages?:
            | Database["public"]["Enums"]["investment_stage"][]
            | null
          investment_thesis?: string | null
          invests_in_underrepresented?: boolean | null
          invests_in_women_founders?: boolean | null
          linkedin_url?: string | null
          name?: string
          network_profile_id?: string | null
          onboarded_to_network?: boolean | null
          outreach_sent?: boolean | null
          outreach_sent_at?: string | null
          parent_company?: string | null
          program_type?: string | null
          responded?: boolean | null
          scraped_at?: string | null
          source_type?: Database["public"]["Enums"]["investor_source_type"]
          source_url?: string | null
          target_geographies?: string[] | null
          updated_at?: string | null
          verified?: boolean | null
          verified_at?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investor_sources_network_profile_id_fkey"
            columns: ["network_profile_id"]
            isOneToOne: false
            referencedRelation: "canonical_profile_state"
            referencedColumns: ["profile_state_id"]
          },
          {
            foreignKeyName: "investor_sources_network_profile_id_fkey"
            columns: ["network_profile_id"]
            isOneToOne: false
            referencedRelation: "network_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kpi_snapshots: {
        Row: {
          business_config_id: string | null
          created_at: string | null
          id: string
          kpi_type: string
          kpi_unit: string | null
          kpi_value: number
          metadata: Json | null
          org_id: string | null
          period_type: string | null
          session_id: string | null
          snapshot_date: string
          source: string | null
          user_id: string
        }
        Insert: {
          business_config_id?: string | null
          created_at?: string | null
          id?: string
          kpi_type: string
          kpi_unit?: string | null
          kpi_value: number
          metadata?: Json | null
          org_id?: string | null
          period_type?: string | null
          session_id?: string | null
          snapshot_date?: string
          source?: string | null
          user_id: string
        }
        Update: {
          business_config_id?: string | null
          created_at?: string | null
          id?: string
          kpi_type?: string
          kpi_unit?: string | null
          kpi_value?: number
          metadata?: Json | null
          org_id?: string | null
          period_type?: string | null
          session_id?: string | null
          snapshot_date?: string
          source?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kpi_snapshots_business_config_id_fkey"
            columns: ["business_config_id"]
            isOneToOne: false
            referencedRelation: "business_config"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kpi_snapshots_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kpi_snapshots_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "agent_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      member_assessment_responses: {
        Row: {
          assessment_id: string
          created_at: string
          hub_user_id: string | null
          id: string
          lead_status: string
          owner_user_id: string
          respondent_email: string | null
          respondent_name: string | null
          responses: Json
          submitted_at: string
        }
        Insert: {
          assessment_id: string
          created_at?: string
          hub_user_id?: string | null
          id?: string
          lead_status?: string
          owner_user_id: string
          respondent_email?: string | null
          respondent_name?: string | null
          responses?: Json
          submitted_at?: string
        }
        Update: {
          assessment_id?: string
          created_at?: string
          hub_user_id?: string | null
          id?: string
          lead_status?: string
          owner_user_id?: string
          respondent_email?: string | null
          respondent_name?: string | null
          responses?: Json
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_assessment_responses_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "member_assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      member_assessments: {
        Row: {
          branding: Json | null
          created_at: string
          credit_cost_per_response: number
          description: string | null
          id: string
          is_active: boolean
          owner_user_id: string
          post_submit_cta_text: string | null
          post_submit_cta_url: string | null
          post_submit_message: string | null
          profile_id: string | null
          questions: Json
          title: string
          total_responses: number
          updated_at: string
        }
        Insert: {
          branding?: Json | null
          created_at?: string
          credit_cost_per_response?: number
          description?: string | null
          id?: string
          is_active?: boolean
          owner_user_id: string
          post_submit_cta_text?: string | null
          post_submit_cta_url?: string | null
          post_submit_message?: string | null
          profile_id?: string | null
          questions?: Json
          title?: string
          total_responses?: number
          updated_at?: string
        }
        Update: {
          branding?: Json | null
          created_at?: string
          credit_cost_per_response?: number
          description?: string | null
          id?: string
          is_active?: boolean
          owner_user_id?: string
          post_submit_cta_text?: string | null
          post_submit_cta_url?: string | null
          post_submit_message?: string | null
          profile_id?: string | null
          questions?: Json
          title?: string
          total_responses?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_assessments_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "canonical_profile_state"
            referencedColumns: ["profile_state_id"]
          },
          {
            foreignKeyName: "member_assessments_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "network_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      model_blueprints: {
        Row: {
          blueprint: Json | null
          business_config_id: string | null
          created_at: string
          founder_summary: string | null
          id: string
          updated_at: string
          user_id: string
          visibility_role: string | null
        }
        Insert: {
          blueprint?: Json | null
          business_config_id?: string | null
          created_at?: string
          founder_summary?: string | null
          id?: string
          updated_at?: string
          user_id: string
          visibility_role?: string | null
        }
        Update: {
          blueprint?: Json | null
          business_config_id?: string | null
          created_at?: string
          founder_summary?: string | null
          id?: string
          updated_at?: string
          user_id?: string
          visibility_role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "model_blueprints_business_config_id_fkey"
            columns: ["business_config_id"]
            isOneToOne: false
            referencedRelation: "business_config"
            referencedColumns: ["id"]
          },
        ]
      }
      network_profiles: {
        Row: {
          access_tier: string
          ai_usage_credits_used: number | null
          ai_usage_last_reset: string | null
          anonymous_alias: string | null
          assessment_score: number | null
          badge_image_url: string | null
          badge_level: Database["public"]["Enums"]["badge_level"] | null
          badge_source: string
          belt_color: Database["public"]["Enums"]["belt_color"] | null
          bio: string | null
          business_name: string | null
          can_offer: string[] | null
          canonical_assessment_id: string | null
          canonical_assessment_source: string | null
          canonical_assessment_updated_at: string | null
          certification_status: string | null
          corporate_company: string | null
          country: string | null
          created_at: string | null
          display_badge_level: string | null
          display_belt_color: string | null
          display_name: string | null
          earnings_total_cents: number | null
          effective_badge_level:
            | Database["public"]["Enums"]["badge_level"]
            | null
          effective_belt_color: Database["public"]["Enums"]["belt_color"] | null
          expertise: string[] | null
          extracted_badge_level: string | null
          extracted_belt_color: string | null
          generated_site_content: Json | null
          government_level: string | null
          has_active_offers: boolean | null
          has_photo: boolean
          how_far_would_you_go: string[] | null
          id: string
          industry: string[] | null
          interests: string[] | null
          investment_range_max: number | null
          investment_range_min: number | null
          investor_focus: string[] | null
          investor_visible: boolean | null
          invited_by_name: string | null
          is_active: boolean | null
          is_certified: boolean
          is_verified: boolean | null
          last_active_at: string | null
          location: string | null
          looking_for: string[] | null
          marketplace_ready: boolean | null
          membership_tier: string | null
          offers: Json | null
          onboarding_completed_at: string | null
          onboarding_created_by: string | null
          onboarding_progress: Json | null
          onboarding_status: string | null
          onboarding_step: string | null
          one_board_status: string | null
          one_board_visible: boolean | null
          page_generation_status: string
          page_ready: boolean
          payout_ready: boolean | null
          persona_classification: string | null
          photo_url: string | null
          platform_fee_cents: number | null
          preferred_site_version: string
          pricing: Json | null
          pricing_visible: boolean | null
          prior_experience_level:
            | Database["public"]["Enums"]["belt_color"]
            | null
          prior_experience_type: string | null
          profile_health_checklist: Json | null
          profile_ready: boolean
          profile_type: string
          referral_source: string | null
          reviewed_at: string | null
          reviewed_badge_level: string | null
          reviewed_belt_color: string | null
          reviewed_by: string | null
          reviewed_notes: string | null
          site_generated_at: string | null
          site_generated_by: string | null
          site_template_type: string | null
          site_version_a_with_photo: Json | null
          site_version_b_no_photo: Json | null
          stripe_account_id: string | null
          stripe_connected: boolean | null
          stripe_customer_id: string | null
          subscription_id: string | null
          subscription_status: string | null
          updated_at: string | null
          user_id: string
          user_type: Database["public"]["Enums"]["network_user_type"]
          wallet_ready: boolean
          what_would_you_do: string[] | null
          who_would_you_become: string[] | null
          workspace_enabled: boolean | null
          workspace_enabled_at: string | null
        }
        Insert: {
          access_tier?: string
          ai_usage_credits_used?: number | null
          ai_usage_last_reset?: string | null
          anonymous_alias?: string | null
          assessment_score?: number | null
          badge_image_url?: string | null
          badge_level?: Database["public"]["Enums"]["badge_level"] | null
          badge_source?: string
          belt_color?: Database["public"]["Enums"]["belt_color"] | null
          bio?: string | null
          business_name?: string | null
          can_offer?: string[] | null
          canonical_assessment_id?: string | null
          canonical_assessment_source?: string | null
          canonical_assessment_updated_at?: string | null
          certification_status?: string | null
          corporate_company?: string | null
          country?: string | null
          created_at?: string | null
          display_badge_level?: string | null
          display_belt_color?: string | null
          display_name?: string | null
          earnings_total_cents?: number | null
          effective_badge_level?:
            | Database["public"]["Enums"]["badge_level"]
            | null
          effective_belt_color?:
            | Database["public"]["Enums"]["belt_color"]
            | null
          expertise?: string[] | null
          extracted_badge_level?: string | null
          extracted_belt_color?: string | null
          generated_site_content?: Json | null
          government_level?: string | null
          has_active_offers?: boolean | null
          has_photo?: boolean
          how_far_would_you_go?: string[] | null
          id?: string
          industry?: string[] | null
          interests?: string[] | null
          investment_range_max?: number | null
          investment_range_min?: number | null
          investor_focus?: string[] | null
          investor_visible?: boolean | null
          invited_by_name?: string | null
          is_active?: boolean | null
          is_certified?: boolean
          is_verified?: boolean | null
          last_active_at?: string | null
          location?: string | null
          looking_for?: string[] | null
          marketplace_ready?: boolean | null
          membership_tier?: string | null
          offers?: Json | null
          onboarding_completed_at?: string | null
          onboarding_created_by?: string | null
          onboarding_progress?: Json | null
          onboarding_status?: string | null
          onboarding_step?: string | null
          one_board_status?: string | null
          one_board_visible?: boolean | null
          page_generation_status?: string
          page_ready?: boolean
          payout_ready?: boolean | null
          persona_classification?: string | null
          photo_url?: string | null
          platform_fee_cents?: number | null
          preferred_site_version?: string
          pricing?: Json | null
          pricing_visible?: boolean | null
          prior_experience_level?:
            | Database["public"]["Enums"]["belt_color"]
            | null
          prior_experience_type?: string | null
          profile_health_checklist?: Json | null
          profile_ready?: boolean
          profile_type?: string
          referral_source?: string | null
          reviewed_at?: string | null
          reviewed_badge_level?: string | null
          reviewed_belt_color?: string | null
          reviewed_by?: string | null
          reviewed_notes?: string | null
          site_generated_at?: string | null
          site_generated_by?: string | null
          site_template_type?: string | null
          site_version_a_with_photo?: Json | null
          site_version_b_no_photo?: Json | null
          stripe_account_id?: string | null
          stripe_connected?: boolean | null
          stripe_customer_id?: string | null
          subscription_id?: string | null
          subscription_status?: string | null
          updated_at?: string | null
          user_id: string
          user_type: Database["public"]["Enums"]["network_user_type"]
          wallet_ready?: boolean
          what_would_you_do?: string[] | null
          who_would_you_become?: string[] | null
          workspace_enabled?: boolean | null
          workspace_enabled_at?: string | null
        }
        Update: {
          access_tier?: string
          ai_usage_credits_used?: number | null
          ai_usage_last_reset?: string | null
          anonymous_alias?: string | null
          assessment_score?: number | null
          badge_image_url?: string | null
          badge_level?: Database["public"]["Enums"]["badge_level"] | null
          badge_source?: string
          belt_color?: Database["public"]["Enums"]["belt_color"] | null
          bio?: string | null
          business_name?: string | null
          can_offer?: string[] | null
          canonical_assessment_id?: string | null
          canonical_assessment_source?: string | null
          canonical_assessment_updated_at?: string | null
          certification_status?: string | null
          corporate_company?: string | null
          country?: string | null
          created_at?: string | null
          display_badge_level?: string | null
          display_belt_color?: string | null
          display_name?: string | null
          earnings_total_cents?: number | null
          effective_badge_level?:
            | Database["public"]["Enums"]["badge_level"]
            | null
          effective_belt_color?:
            | Database["public"]["Enums"]["belt_color"]
            | null
          expertise?: string[] | null
          extracted_badge_level?: string | null
          extracted_belt_color?: string | null
          generated_site_content?: Json | null
          government_level?: string | null
          has_active_offers?: boolean | null
          has_photo?: boolean
          how_far_would_you_go?: string[] | null
          id?: string
          industry?: string[] | null
          interests?: string[] | null
          investment_range_max?: number | null
          investment_range_min?: number | null
          investor_focus?: string[] | null
          investor_visible?: boolean | null
          invited_by_name?: string | null
          is_active?: boolean | null
          is_certified?: boolean
          is_verified?: boolean | null
          last_active_at?: string | null
          location?: string | null
          looking_for?: string[] | null
          marketplace_ready?: boolean | null
          membership_tier?: string | null
          offers?: Json | null
          onboarding_completed_at?: string | null
          onboarding_created_by?: string | null
          onboarding_progress?: Json | null
          onboarding_status?: string | null
          onboarding_step?: string | null
          one_board_status?: string | null
          one_board_visible?: boolean | null
          page_generation_status?: string
          page_ready?: boolean
          payout_ready?: boolean | null
          persona_classification?: string | null
          photo_url?: string | null
          platform_fee_cents?: number | null
          preferred_site_version?: string
          pricing?: Json | null
          pricing_visible?: boolean | null
          prior_experience_level?:
            | Database["public"]["Enums"]["belt_color"]
            | null
          prior_experience_type?: string | null
          profile_health_checklist?: Json | null
          profile_ready?: boolean
          profile_type?: string
          referral_source?: string | null
          reviewed_at?: string | null
          reviewed_badge_level?: string | null
          reviewed_belt_color?: string | null
          reviewed_by?: string | null
          reviewed_notes?: string | null
          site_generated_at?: string | null
          site_generated_by?: string | null
          site_template_type?: string | null
          site_version_a_with_photo?: Json | null
          site_version_b_no_photo?: Json | null
          stripe_account_id?: string | null
          stripe_connected?: boolean | null
          stripe_customer_id?: string | null
          subscription_id?: string | null
          subscription_status?: string | null
          updated_at?: string | null
          user_id?: string
          user_type?: Database["public"]["Enums"]["network_user_type"]
          wallet_ready?: boolean
          what_would_you_do?: string[] | null
          who_would_you_become?: string[] | null
          workspace_enabled?: boolean | null
          workspace_enabled_at?: string | null
        }
        Relationships: []
      }
      openclaw_beta_cohort: {
        Row: {
          added_at: string
          id: string
          is_active: boolean
          notes: string | null
          user_id: string
        }
        Insert: {
          added_at?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          user_id: string
        }
        Update: {
          added_at?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          user_id?: string
        }
        Relationships: []
      }
      openclaw_run_log: {
        Row: {
          cohort_size: number | null
          completed_at: string | null
          errors: Json | null
          id: string
          introductions_written: number | null
          matches_written: number | null
          metadata: Json | null
          next_moves_written: number | null
          opportunities_written: number | null
          run_id: string
          signal_updates_written: number | null
          started_at: string
          status: string
        }
        Insert: {
          cohort_size?: number | null
          completed_at?: string | null
          errors?: Json | null
          id?: string
          introductions_written?: number | null
          matches_written?: number | null
          metadata?: Json | null
          next_moves_written?: number | null
          opportunities_written?: number | null
          run_id: string
          signal_updates_written?: number | null
          started_at?: string
          status?: string
        }
        Update: {
          cohort_size?: number | null
          completed_at?: string | null
          errors?: Json | null
          id?: string
          introductions_written?: number | null
          matches_written?: number | null
          metadata?: Json | null
          next_moves_written?: number | null
          opportunities_written?: number | null
          run_id?: string
          signal_updates_written?: number | null
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      organizations: {
        Row: {
          api_key: string
          created_at: string
          id: string
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          api_key?: string
          created_at?: string
          id?: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          api_key?: string
          created_at?: string
          id?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      overnight_finds: {
        Row: {
          category: string
          confidence: number | null
          created_at: string
          cta_action: Json | null
          cta_label: string
          expires_at: string | null
          id: string
          is_seeded: boolean
          source: string | null
          status: string
          summary: string | null
          title: string
          user_id: string
        }
        Insert: {
          category?: string
          confidence?: number | null
          created_at?: string
          cta_action?: Json | null
          cta_label?: string
          expires_at?: string | null
          id?: string
          is_seeded?: boolean
          source?: string | null
          status?: string
          summary?: string | null
          title: string
          user_id: string
        }
        Update: {
          category?: string
          confidence?: number | null
          created_at?: string
          cta_action?: Json | null
          cta_label?: string
          expires_at?: string | null
          id?: string
          is_seeded?: boolean
          source?: string | null
          status?: string
          summary?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      pitch_deck_artifacts: {
        Row: {
          artifact_payload: Json
          artifact_type: string
          created_at: string
          id: string
          session_id: string
          user_id: string
          version: number
        }
        Insert: {
          artifact_payload?: Json
          artifact_type: string
          created_at?: string
          id?: string
          session_id: string
          user_id: string
          version?: number
        }
        Update: {
          artifact_payload?: Json
          artifact_type?: string
          created_at?: string
          id?: string
          session_id?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "pitch_deck_artifacts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "pitch_deck_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      pitch_deck_sessions: {
        Row: {
          business_id: string | null
          cfo_output_id: string | null
          created_at: string
          funding_goal_type: string | null
          id: string
          investor_type: string | null
          raise_amount: number | null
          raise_type: string | null
          stage: string | null
          status: string
          traction_points: Json | null
          updated_at: string
          use_of_funds: Json | null
          user_id: string
        }
        Insert: {
          business_id?: string | null
          cfo_output_id?: string | null
          created_at?: string
          funding_goal_type?: string | null
          id?: string
          investor_type?: string | null
          raise_amount?: number | null
          raise_type?: string | null
          stage?: string | null
          status?: string
          traction_points?: Json | null
          updated_at?: string
          use_of_funds?: Json | null
          user_id: string
        }
        Update: {
          business_id?: string | null
          cfo_output_id?: string | null
          created_at?: string
          funding_goal_type?: string | null
          id?: string
          investor_type?: string | null
          raise_amount?: number | null
          raise_type?: string | null
          stage?: string | null
          status?: string
          traction_points?: Json | null
          updated_at?: string
          use_of_funds?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pitch_deck_sessions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_config"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pitch_deck_sessions_cfo_output_id_fkey"
            columns: ["cfo_output_id"]
            isOneToOne: false
            referencedRelation: "financial_models"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_transactions: {
        Row: {
          created_at: string
          gross_amount_cents: number
          id: string
          metadata: Json | null
          net_revenue_cents: number
          partner_amount_cents: number
          platform_fee_cents: number
          status: string
          stripe_customer_id: string | null
          stripe_fee_cents: number
          stripe_payment_intent_id: string | null
          transaction_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          gross_amount_cents?: number
          id?: string
          metadata?: Json | null
          net_revenue_cents?: number
          partner_amount_cents?: number
          platform_fee_cents?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_fee_cents?: number
          stripe_payment_intent_id?: string | null
          transaction_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          gross_amount_cents?: number
          id?: string
          metadata?: Json | null
          net_revenue_cents?: number
          partner_amount_cents?: number
          platform_fee_cents?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_fee_cents?: number
          stripe_payment_intent_id?: string | null
          transaction_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profile_privacy: {
        Row: {
          created_at: string | null
          id: string
          network_show_bio: boolean | null
          network_show_expertise: boolean | null
          network_show_photo: boolean | null
          network_show_social_links: boolean | null
          portal_anonymous_contribution: boolean | null
          portal_show_assessment_summary: boolean | null
          portal_show_badge: boolean | null
          portal_show_bio: boolean | null
          portal_show_business_name: boolean | null
          portal_show_expertise: boolean | null
          portal_show_industry: boolean | null
          portal_show_location: boolean | null
          portal_show_name: boolean | null
          safety_mode: boolean | null
          show_badge: boolean | null
          show_business_name: boolean | null
          show_email: boolean | null
          show_industry: boolean | null
          show_location: boolean | null
          show_name: boolean | null
          show_phone: boolean | null
          updated_at: string | null
          user_id: string
          visibility_level:
            | Database["public"]["Enums"]["visibility_level"]
            | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          network_show_bio?: boolean | null
          network_show_expertise?: boolean | null
          network_show_photo?: boolean | null
          network_show_social_links?: boolean | null
          portal_anonymous_contribution?: boolean | null
          portal_show_assessment_summary?: boolean | null
          portal_show_badge?: boolean | null
          portal_show_bio?: boolean | null
          portal_show_business_name?: boolean | null
          portal_show_expertise?: boolean | null
          portal_show_industry?: boolean | null
          portal_show_location?: boolean | null
          portal_show_name?: boolean | null
          safety_mode?: boolean | null
          show_badge?: boolean | null
          show_business_name?: boolean | null
          show_email?: boolean | null
          show_industry?: boolean | null
          show_location?: boolean | null
          show_name?: boolean | null
          show_phone?: boolean | null
          updated_at?: string | null
          user_id: string
          visibility_level?:
            | Database["public"]["Enums"]["visibility_level"]
            | null
        }
        Update: {
          created_at?: string | null
          id?: string
          network_show_bio?: boolean | null
          network_show_expertise?: boolean | null
          network_show_photo?: boolean | null
          network_show_social_links?: boolean | null
          portal_anonymous_contribution?: boolean | null
          portal_show_assessment_summary?: boolean | null
          portal_show_badge?: boolean | null
          portal_show_bio?: boolean | null
          portal_show_business_name?: boolean | null
          portal_show_expertise?: boolean | null
          portal_show_industry?: boolean | null
          portal_show_location?: boolean | null
          portal_show_name?: boolean | null
          safety_mode?: boolean | null
          show_badge?: boolean | null
          show_business_name?: boolean | null
          show_email?: boolean | null
          show_industry?: boolean | null
          show_location?: boolean | null
          show_name?: boolean | null
          show_phone?: boolean | null
          updated_at?: string | null
          user_id?: string
          visibility_level?:
            | Database["public"]["Enums"]["visibility_level"]
            | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          assessment_completed_at: string | null
          created_at: string
          credentials: string | null
          email: string | null
          foundhers50: boolean | null
          full_name: string | null
          id: string
          is_ambassador: boolean | null
          organization_id: string | null
          referred_by: string | null
          renewal_date: string | null
          updated_at: string
        }
        Insert: {
          assessment_completed_at?: string | null
          created_at?: string
          credentials?: string | null
          email?: string | null
          foundhers50?: boolean | null
          full_name?: string | null
          id: string
          is_ambassador?: boolean | null
          organization_id?: string | null
          referred_by?: string | null
          renewal_date?: string | null
          updated_at?: string
        }
        Update: {
          assessment_completed_at?: string | null
          created_at?: string
          credentials?: string | null
          email?: string | null
          foundhers50?: boolean | null
          full_name?: string | null
          id?: string
          is_ambassador?: boolean | null
          organization_id?: string | null
          referred_by?: string | null
          renewal_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      progress_logs: {
        Row: {
          commitment_id: string | null
          created_at: string
          id: string
          status_update: string
          user_id: string
        }
        Insert: {
          commitment_id?: string | null
          created_at?: string
          id?: string
          status_update: string
          user_id: string
        }
        Update: {
          commitment_id?: string | null
          created_at?: string
          id?: string
          status_update?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "progress_logs_commitment_id_fkey"
            columns: ["commitment_id"]
            isOneToOne: false
            referencedRelation: "user_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_clicks: {
        Row: {
          created_at: string
          id: string
          referral_code: string
          referrer_id: string
          source: string | null
          visitor_ip_hash: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          referral_code: string
          referrer_id: string
          source?: string | null
          visitor_ip_hash?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          referral_code?: string
          referrer_id?: string
          source?: string | null
          visitor_ip_hash?: string | null
        }
        Relationships: []
      }
      referrals: {
        Row: {
          commission_rate: number
          commission_tier: string | null
          converted_at: string | null
          created_at: string
          id: string
          referral_started_at: string | null
          referred_email: string | null
          referred_user_id: string | null
          referrer_id: string
          status: string
          total_commission: number
          updated_at: string
        }
        Insert: {
          commission_rate?: number
          commission_tier?: string | null
          converted_at?: string | null
          created_at?: string
          id?: string
          referral_started_at?: string | null
          referred_email?: string | null
          referred_user_id?: string | null
          referrer_id: string
          status?: string
          total_commission?: number
          updated_at?: string
        }
        Update: {
          commission_rate?: number
          commission_tier?: string | null
          converted_at?: string | null
          created_at?: string
          id?: string
          referral_started_at?: string | null
          referred_email?: string | null
          referred_user_id?: string | null
          referrer_id?: string
          status?: string
          total_commission?: number
          updated_at?: string
        }
        Relationships: []
      }
      revenue_events: {
        Row: {
          amount: number
          created_at: string
          currency: string | null
          customer_email: string | null
          description: string | null
          event_type: string
          id: string
          metadata: Json | null
          product_id: string | null
          product_name: string | null
          source_project: string | null
          stripe_customer_id: string | null
          stripe_event_id: string | null
          stripe_payment_intent_id: string | null
          stripe_subscription_id: string | null
          synced_at: string | null
        }
        Insert: {
          amount?: number
          created_at?: string
          currency?: string | null
          customer_email?: string | null
          description?: string | null
          event_type: string
          id?: string
          metadata?: Json | null
          product_id?: string | null
          product_name?: string | null
          source_project?: string | null
          stripe_customer_id?: string | null
          stripe_event_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_subscription_id?: string | null
          synced_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string | null
          customer_email?: string | null
          description?: string | null
          event_type?: string
          id?: string
          metadata?: Json | null
          product_id?: string | null
          product_name?: string | null
          source_project?: string | null
          stripe_customer_id?: string | null
          stripe_event_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_subscription_id?: string | null
          synced_at?: string | null
        }
        Relationships: []
      }
      show_requests: {
        Row: {
          admin_notes: string | null
          calendar_event_id: string | null
          created_at: string
          credits_charged: number | null
          denial_reason: string | null
          description: string
          expert_id: string | null
          frequency: string
          id: string
          modifications: string | null
          offering: string
          paid_with_credits: boolean | null
          photo_asset_url: string | null
          preferred_format: string | null
          preparation_notes: string | null
          preparation_submitted: boolean | null
          proposed_day: string | null
          proposed_time: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          scheduled_date: string | null
          scheduled_time: string | null
          status: string
          topic: string
          updated_at: string
          user_id: string
          wants_to_host: boolean | null
          wants_to_list: boolean | null
          zoom_link: string | null
        }
        Insert: {
          admin_notes?: string | null
          calendar_event_id?: string | null
          created_at?: string
          credits_charged?: number | null
          denial_reason?: string | null
          description: string
          expert_id?: string | null
          frequency: string
          id?: string
          modifications?: string | null
          offering: string
          paid_with_credits?: boolean | null
          photo_asset_url?: string | null
          preferred_format?: string | null
          preparation_notes?: string | null
          preparation_submitted?: boolean | null
          proposed_day?: string | null
          proposed_time?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scheduled_date?: string | null
          scheduled_time?: string | null
          status?: string
          topic: string
          updated_at?: string
          user_id: string
          wants_to_host?: boolean | null
          wants_to_list?: boolean | null
          zoom_link?: string | null
        }
        Update: {
          admin_notes?: string | null
          calendar_event_id?: string | null
          created_at?: string
          credits_charged?: number | null
          denial_reason?: string | null
          description?: string
          expert_id?: string | null
          frequency?: string
          id?: string
          modifications?: string | null
          offering?: string
          paid_with_credits?: boolean | null
          photo_asset_url?: string | null
          preferred_format?: string | null
          preparation_notes?: string | null
          preparation_submitted?: boolean | null
          proposed_day?: string | null
          proposed_time?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scheduled_date?: string | null
          scheduled_time?: string | null
          status?: string
          topic?: string
          updated_at?: string
          user_id?: string
          wants_to_host?: boolean | null
          wants_to_list?: boolean | null
          zoom_link?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "show_requests_expert_id_fkey"
            columns: ["expert_id"]
            isOneToOne: false
            referencedRelation: "experts"
            referencedColumns: ["id"]
          },
        ]
      }
      show_rsvps: {
        Row: {
          attended: boolean | null
          cancelled_at: string | null
          created_at: string
          credits_charged: number | null
          id: string
          is_guaranteed: boolean | null
          membership_tier: string | null
          no_show_penalty_applied: boolean | null
          no_show_processed: boolean | null
          no_show_processed_at: string | null
          seat_limit: number
          show_day: string
          show_id: string
          show_time: string
          show_title: string
          user_id: string
          zoom_link: string | null
        }
        Insert: {
          attended?: boolean | null
          cancelled_at?: string | null
          created_at?: string
          credits_charged?: number | null
          id?: string
          is_guaranteed?: boolean | null
          membership_tier?: string | null
          no_show_penalty_applied?: boolean | null
          no_show_processed?: boolean | null
          no_show_processed_at?: string | null
          seat_limit: number
          show_day: string
          show_id: string
          show_time: string
          show_title: string
          user_id: string
          zoom_link?: string | null
        }
        Update: {
          attended?: boolean | null
          cancelled_at?: string | null
          created_at?: string
          credits_charged?: number | null
          id?: string
          is_guaranteed?: boolean | null
          membership_tier?: string | null
          no_show_penalty_applied?: boolean | null
          no_show_processed?: boolean | null
          no_show_processed_at?: string | null
          seat_limit?: number
          show_day?: string
          show_id?: string
          show_time?: string
          show_title?: string
          user_id?: string
          zoom_link?: string | null
        }
        Relationships: []
      }
      show_waitlist: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          notified_at: string | null
          position: number
          show_day: string
          show_id: string
          show_time: string
          show_title: string
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          notified_at?: string | null
          position?: number
          show_day: string
          show_id: string
          show_time: string
          show_title: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          notified_at?: string | null
          position?: number
          show_day?: string
          show_id?: string
          show_time?: string
          show_title?: string
          user_id?: string
        }
        Relationships: []
      }
      sponsored_memberships: {
        Row: {
          activation_code: string | null
          amount_cents: number
          created_at: string
          currency: string | null
          id: string
          is_anonymous: boolean | null
          message: string | null
          recipient_country: string | null
          recipient_email: string
          recipient_name: string
          redeemed_at: string | null
          redeemed_by: string | null
          sponsor_email: string | null
          sponsor_name: string | null
          status: string | null
          stripe_session_id: string
          tier: string
          updated_at: string
        }
        Insert: {
          activation_code?: string | null
          amount_cents: number
          created_at?: string
          currency?: string | null
          id?: string
          is_anonymous?: boolean | null
          message?: string | null
          recipient_country?: string | null
          recipient_email: string
          recipient_name: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          sponsor_email?: string | null
          sponsor_name?: string | null
          status?: string | null
          stripe_session_id: string
          tier: string
          updated_at?: string
        }
        Update: {
          activation_code?: string | null
          amount_cents?: number
          created_at?: string
          currency?: string | null
          id?: string
          is_anonymous?: boolean | null
          message?: string | null
          recipient_country?: string | null
          recipient_email?: string
          recipient_name?: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          sponsor_email?: string | null
          sponsor_name?: string | null
          status?: string | null
          stripe_session_id?: string
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      test_mode_audit_log: {
        Row: {
          action: string
          actor_user_id: string
          created_at: string
          id: string
          metadata: Json | null
          payload: Json | null
          record_id: string | null
          table_name: string
          target_user_id: string
        }
        Insert: {
          action: string
          actor_user_id: string
          created_at?: string
          id?: string
          metadata?: Json | null
          payload?: Json | null
          record_id?: string | null
          table_name: string
          target_user_id: string
        }
        Update: {
          action?: string
          actor_user_id?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          payload?: Json | null
          record_id?: string | null
          table_name?: string
          target_user_id?: string
        }
        Relationships: []
      }
      test_mode_config: {
        Row: {
          allowed_actor_ids: string[] | null
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          notes: string | null
          target_user_id: string
          target_user_name: string | null
          updated_at: string
        }
        Insert: {
          allowed_actor_ids?: string[] | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          notes?: string | null
          target_user_id: string
          target_user_name?: string | null
          updated_at?: string
        }
        Update: {
          allowed_actor_ids?: string[] | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          notes?: string | null
          target_user_id?: string
          target_user_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      tester_access_codes: {
        Row: {
          code: string
          created_at: string | null
          created_by: string | null
          description: string | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          tester_id: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          tester_id?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          tester_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tester_access_codes_tester_id_fkey"
            columns: ["tester_id"]
            isOneToOne: false
            referencedRelation: "tester_leaderboard"
            referencedColumns: ["tester_id"]
          },
          {
            foreignKeyName: "tester_access_codes_tester_id_fkey"
            columns: ["tester_id"]
            isOneToOne: false
            referencedRelation: "testers"
            referencedColumns: ["id"]
          },
        ]
      }
      tester_email_tracking: {
        Row: {
          created_at: string
          delivered_at: string | null
          email_type: string
          failed_at: string | null
          failure_reason: string | null
          id: string
          opened_at: string | null
          resend_email_id: string | null
          sent_at: string | null
          status: string
          tester_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          delivered_at?: string | null
          email_type?: string
          failed_at?: string | null
          failure_reason?: string | null
          id?: string
          opened_at?: string | null
          resend_email_id?: string | null
          sent_at?: string | null
          status?: string
          tester_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          email_type?: string
          failed_at?: string | null
          failure_reason?: string | null
          id?: string
          opened_at?: string | null
          resend_email_id?: string | null
          sent_at?: string | null
          status?: string
          tester_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tester_email_tracking_tester_id_fkey"
            columns: ["tester_id"]
            isOneToOne: false
            referencedRelation: "tester_leaderboard"
            referencedColumns: ["tester_id"]
          },
          {
            foreignKeyName: "tester_email_tracking_tester_id_fkey"
            columns: ["tester_id"]
            isOneToOne: false
            referencedRelation: "testers"
            referencedColumns: ["id"]
          },
        ]
      }
      tester_sessions: {
        Row: {
          bug_reports_count: number | null
          completion_email_sent_at: string | null
          created_at: string | null
          credits_awarded: number | null
          id: string
          login_email_sent_at: string | null
          notes: string | null
          project_name: string | null
          reminder_email_sent_at: string | null
          step_created_zoom: boolean | null
          step_received: boolean | null
          step_recorded: boolean | null
          step_submitted: boolean | null
          step_uploaded: boolean | null
          submitted_at: string | null
          tester_comments: string | null
          tester_id: string
          updated_at: string | null
          video_uploaded_at: string | null
          wistia_video_id: string | null
          wistia_video_url: string | null
        }
        Insert: {
          bug_reports_count?: number | null
          completion_email_sent_at?: string | null
          created_at?: string | null
          credits_awarded?: number | null
          id?: string
          login_email_sent_at?: string | null
          notes?: string | null
          project_name?: string | null
          reminder_email_sent_at?: string | null
          step_created_zoom?: boolean | null
          step_received?: boolean | null
          step_recorded?: boolean | null
          step_submitted?: boolean | null
          step_uploaded?: boolean | null
          submitted_at?: string | null
          tester_comments?: string | null
          tester_id: string
          updated_at?: string | null
          video_uploaded_at?: string | null
          wistia_video_id?: string | null
          wistia_video_url?: string | null
        }
        Update: {
          bug_reports_count?: number | null
          completion_email_sent_at?: string | null
          created_at?: string | null
          credits_awarded?: number | null
          id?: string
          login_email_sent_at?: string | null
          notes?: string | null
          project_name?: string | null
          reminder_email_sent_at?: string | null
          step_created_zoom?: boolean | null
          step_received?: boolean | null
          step_recorded?: boolean | null
          step_submitted?: boolean | null
          step_uploaded?: boolean | null
          submitted_at?: string | null
          tester_comments?: string | null
          tester_id?: string
          updated_at?: string | null
          video_uploaded_at?: string | null
          wistia_video_id?: string | null
          wistia_video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tester_sessions_tester_id_fkey"
            columns: ["tester_id"]
            isOneToOne: false
            referencedRelation: "tester_leaderboard"
            referencedColumns: ["tester_id"]
          },
          {
            foreignKeyName: "tester_sessions_tester_id_fkey"
            columns: ["tester_id"]
            isOneToOne: false
            referencedRelation: "testers"
            referencedColumns: ["id"]
          },
        ]
      }
      testers: {
        Row: {
          alternate_emails: string[] | null
          avatar_url: string | null
          created_at: string | null
          display_name: string | null
          email: string
          id: string
          is_active: boolean | null
          is_public: boolean | null
          last_login_at: string | null
          name: string
          total_credits_earned: number | null
          total_sessions: number | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          alternate_emails?: string[] | null
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          email: string
          id?: string
          is_active?: boolean | null
          is_public?: boolean | null
          last_login_at?: string | null
          name: string
          total_credits_earned?: number | null
          total_sessions?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          alternate_emails?: string[] | null
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          email?: string
          id?: string
          is_active?: boolean | null
          is_public?: boolean | null
          last_login_at?: string | null
          name?: string
          total_credits_earned?: number | null
          total_sessions?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_goals: {
        Row: {
          completed_at: string | null
          created_at: string
          current_value: number | null
          goal_statement: string
          goal_type: string | null
          id: string
          notes: string | null
          priority: number | null
          session_id: string | null
          status: string
          target_date: string | null
          target_metric: string | null
          target_value: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          current_value?: number | null
          goal_statement: string
          goal_type?: string | null
          id?: string
          notes?: string | null
          priority?: number | null
          session_id?: string | null
          status?: string
          target_date?: string | null
          target_metric?: string | null
          target_value?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          current_value?: number | null
          goal_statement?: string
          goal_type?: string | null
          id?: string
          notes?: string | null
          priority?: number | null
          session_id?: string | null
          status?: string
          target_date?: string | null
          target_metric?: string | null
          target_value?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_goals_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "agent_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_tasks: {
        Row: {
          blocker_reason: string | null
          commitment_confirmed: boolean | null
          completed_at: string | null
          completion_notes: string | null
          created_at: string
          due_date: string | null
          due_time: string | null
          goal_id: string | null
          id: string
          rescheduled_from: string | null
          session_id: string | null
          status: string
          task_description: string
          updated_at: string
          user_id: string
        }
        Insert: {
          blocker_reason?: string | null
          commitment_confirmed?: boolean | null
          completed_at?: string | null
          completion_notes?: string | null
          created_at?: string
          due_date?: string | null
          due_time?: string | null
          goal_id?: string | null
          id?: string
          rescheduled_from?: string | null
          session_id?: string | null
          status?: string
          task_description: string
          updated_at?: string
          user_id: string
        }
        Update: {
          blocker_reason?: string | null
          commitment_confirmed?: boolean | null
          completed_at?: string | null
          completion_notes?: string | null
          created_at?: string
          due_date?: string | null
          due_time?: string | null
          goal_id?: string | null
          id?: string
          rescheduled_from?: string | null
          session_id?: string | null
          status?: string
          task_description?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_tasks_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "user_goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_tasks_rescheduled_from_fkey"
            columns: ["rescheduled_from"]
            isOneToOne: false
            referencedRelation: "user_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_tasks_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "agent_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      video_transcripts: {
        Row: {
          created_at: string
          duration_seconds: number | null
          error_message: string | null
          file_name: string
          file_size: number | null
          id: string
          key_points: Json | null
          processed_at: string | null
          status: string
          storage_path: string
          summary: string | null
          transcript: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          error_message?: string | null
          file_name: string
          file_size?: number | null
          id?: string
          key_points?: Json | null
          processed_at?: string | null
          status?: string
          storage_path: string
          summary?: string | null
          transcript?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          error_message?: string | null
          file_name?: string
          file_size?: number | null
          id?: string
          key_points?: Json | null
          processed_at?: string | null
          status?: string
          storage_path?: string
          summary?: string | null
          transcript?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wallet_balances: {
        Row: {
          cash_balance: number
          created_at: string
          credits: number
          id: string
          lifetime_credits: number
          lifetime_earnings: number
          updated_at: string
          user_id: string
        }
        Insert: {
          cash_balance?: number
          created_at?: string
          credits?: number
          id?: string
          lifetime_credits?: number
          lifetime_earnings?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          cash_balance?: number
          created_at?: string
          credits?: number
          id?: string
          lifetime_credits?: number
          lifetime_earnings?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wallet_balances_backup_20260325: {
        Row: {
          cash_balance: number | null
          created_at: string | null
          credits: number | null
          id: string | null
          lifetime_credits: number | null
          lifetime_earnings: number | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          cash_balance?: number | null
          created_at?: string | null
          credits?: number | null
          id?: string | null
          lifetime_credits?: number | null
          lifetime_earnings?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          cash_balance?: number | null
          created_at?: string | null
          credits?: number | null
          id?: string | null
          lifetime_credits?: number | null
          lifetime_earnings?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount: number
          claimed: boolean
          claimed_at: string | null
          created_at: string
          credits: number | null
          description: string
          expires_at: string | null
          id: string
          is_expired: boolean | null
          reference_id: string | null
          reference_type: string | null
          type: string
          user_id: string
        }
        Insert: {
          amount: number
          claimed?: boolean
          claimed_at?: string | null
          created_at?: string
          credits?: number | null
          description: string
          expires_at?: string | null
          id?: string
          is_expired?: boolean | null
          reference_id?: string | null
          reference_type?: string | null
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          claimed?: boolean
          claimed_at?: string | null
          created_at?: string
          credits?: number | null
          description?: string
          expires_at?: string | null
          id?: string
          is_expired?: boolean | null
          reference_id?: string | null
          reference_type?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      wallet_transactions_backup_20260325: {
        Row: {
          amount: number | null
          claimed: boolean | null
          claimed_at: string | null
          created_at: string | null
          credits: number | null
          description: string | null
          id: string | null
          reference_id: string | null
          reference_type: string | null
          type: string | null
          user_id: string | null
        }
        Insert: {
          amount?: number | null
          claimed?: boolean | null
          claimed_at?: string | null
          created_at?: string | null
          credits?: number | null
          description?: string | null
          id?: string | null
          reference_id?: string | null
          reference_type?: string | null
          type?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number | null
          claimed?: boolean | null
          claimed_at?: string | null
          created_at?: string | null
          credits?: number | null
          description?: string | null
          id?: string | null
          reference_id?: string | null
          reference_type?: string | null
          type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      worldwide_stage_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          source: string | null
          stage: string
          submitted_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          phone?: string | null
          source?: string | null
          stage: string
          submitted_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          source?: string | null
          stage?: string
          submitted_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      canonical_profile_state: {
        Row: {
          action_items: string[] | null
          assessment_source: string | null
          badge_source: string | null
          business_description: string | null
          business_development_score: number | null
          business_name: string | null
          can_offer: string[] | null
          canonical_assessment_id: string | null
          canonical_assessment_source: string | null
          canonical_assessment_updated_at: string | null
          certification_status: string | null
          country: string | null
          current_state_score: number | null
          deal_maker_score: number | null
          display_name: string | null
          effective_badge_level:
            | Database["public"]["Enums"]["badge_level"]
            | null
          effective_belt_color: Database["public"]["Enums"]["belt_color"] | null
          email: string | null
          extracted_badge_level: string | null
          extracted_belt_color: string | null
          full_name: string | null
          funding_readiness_score: number | null
          goals_12_months: string | null
          growth_areas: string[] | null
          has_photo: boolean | null
          headline: string | null
          industry: string[] | null
          location: string | null
          looking_for: string[] | null
          membership_tier: string | null
          overall_score: number | null
          page_generation_status: string | null
          page_ready: boolean | null
          photo_url: string | null
          preferred_site_version: string | null
          profile_ready: boolean | null
          profile_state_id: string | null
          reviewed_badge_level: string | null
          reviewed_belt_color: string | null
          site_version_a_with_photo: Json | null
          site_version_b_no_photo: Json | null
          strengths: string[] | null
          the_one: string | null
          user_id: string | null
          user_type: Database["public"]["Enums"]["network_user_type"] | null
          vision: string | null
          vision_score: number | null
          wallet_ready: boolean | null
        }
        Relationships: []
      }
      tester_leaderboard: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          display_name: string | null
          is_complete: boolean | null
          last_active_at: string | null
          steps_completed: number | null
          tester_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      can_access_internal_config: {
        Args: {
          config_row: Database["public"]["Tables"]["business_config"]["Row"]
        }
        Returns: boolean
      }
      can_view_network_profile: {
        Args: { _target_user_id: string }
        Returns: boolean
      }
      claim_credits: { Args: { transaction_id: string }; Returns: boolean }
      compute_effective_badge: {
        Args: {
          _extracted_badge: string
          _extracted_belt: string
          _reviewed_badge: string
          _reviewed_belt: string
        }
        Returns: {
          badge_source: string
          effective_badge_level: Database["public"]["Enums"]["badge_level"]
          effective_belt_color: Database["public"]["Enums"]["belt_color"]
        }[]
      }
      expire_stale_credits: { Args: never; Returns: Json }
      find_profile_by_invite_code: {
        Args: { p_code: string }
        Returns: {
          full_name: string
          id: string
        }[]
      }
      generate_contact_dedupe_hash: {
        Args: {
          p_company: string
          p_email: string
          p_name: string
          p_phone: string
        }
        Returns: string
      }
      get_active_business_config: {
        Args: { _user_id: string }
        Returns: string
      }
      get_effective_badge_level: {
        Args: { p_badge_level: string; p_reviewed_badge_level: string }
        Returns: string
      }
      get_effective_belt_color: {
        Args: { p_belt_color: string; p_reviewed_belt_color: string }
        Returns: string
      }
      get_primary_business_for_org: {
        Args: { _org_id?: string; _user_id: string }
        Returns: string
      }
      get_public_experts: {
        Args: {
          industry_filter?: string
          limit_count?: number
          offset_count?: number
          search_query?: string
        }
        Returns: {
          badge_level: string
          belt_color: string
          bio: string
          credentials: string[]
          expertise: string[]
          hourly_rate: number
          id: string
          image_url: string
          industry: string
          is_ambassador: boolean
          is_available: boolean
          location: string
          name: string
          primary_role: string
          rate_currency: string
          rating: number
          sessions_completed: number
          show_in_ambassador_directory: boolean
          show_pricing: boolean
          title: string
          user_id: string
          video_intro_url: string
          website_url: string
        }[]
      }
      get_user_org: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_hub_admin: { Args: { _user_id: string }; Returns: boolean }
      map_badge_level_to_belt: {
        Args: { _badge: string }
        Returns: Database["public"]["Enums"]["belt_color"]
      }
      map_belt_to_badge_level: {
        Args: { _belt: string }
        Returns: Database["public"]["Enums"]["badge_level"]
      }
      mask_email: { Args: { _email: string }; Returns: string }
      normalize_phone_e164: { Args: { phone: string }; Returns: string }
      populate_daily_metrics: { Args: never; Returns: Json }
      update_artifact_test_mode: {
        Args: {
          p_artifact_id: string
          p_target_user_id: string
          p_updates: Json
        }
        Returns: boolean
      }
      update_onboarding_status: {
        Args: {
          p_agent?: string
          p_progress?: Json
          p_status: string
          p_step?: string
          p_user_id: string
        }
        Returns: Json
      }
      update_profile_health_item: {
        Args: {
          p_agent?: string
          p_item: string
          p_section: string
          p_user_id: string
          p_value: boolean
        }
        Returns: Json
      }
      write_artifact_test_mode: {
        Args: {
          p_assumptions?: Json
          p_created_by_agent?: string
          p_model_name: string
          p_proforma_data?: Json
          p_scenario_type?: string
          p_status?: string
          p_target_user_id: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "hub_admin" | "org_admin" | "org_member"
      badge_level:
        | "emerging"
        | "rising"
        | "established"
        | "leading"
        | "visionary"
        | "pioneer"
        | "trailblazer"
        | "growing"
        | "owning"
        | "deal_maker"
        | "agency"
        | "proven"
        | "scaling"
        | "deal_making"
      belt_color:
        | "white"
        | "yellow"
        | "orange"
        | "green"
        | "blue"
        | "purple"
        | "black"
      connection_status:
        | "pending"
        | "accepted"
        | "rejected"
        | "expired"
        | "escalated"
      investment_stage:
        | "pre_seed"
        | "seed"
        | "series_a"
        | "series_b"
        | "series_c_plus"
        | "growth"
        | "any"
      investor_source_type:
        | "vc_fund"
        | "angel"
        | "corporate_venture"
        | "family_office"
        | "accelerator"
        | "corporate_innovation"
      network_user_type:
        | "entrepreneur_first_time"
        | "entrepreneur_serial"
        | "entrepreneur_proven"
        | "entrepreneur_executive"
        | "investor"
        | "government"
        | "corporate_leader"
        | "mentor_advisor"
        | "service_provider"
      recommendation_type:
        | "match"
        | "opportunity"
        | "next_move"
        | "signal_update"
      visibility_level:
        | "public"
        | "network_only"
        | "connections_only"
        | "private"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["hub_admin", "org_admin", "org_member"],
      badge_level: [
        "emerging",
        "rising",
        "established",
        "leading",
        "visionary",
        "pioneer",
        "trailblazer",
        "growing",
        "owning",
        "deal_maker",
        "agency",
        "proven",
        "scaling",
        "deal_making",
      ],
      belt_color: [
        "white",
        "yellow",
        "orange",
        "green",
        "blue",
        "purple",
        "black",
      ],
      connection_status: [
        "pending",
        "accepted",
        "rejected",
        "expired",
        "escalated",
      ],
      investment_stage: [
        "pre_seed",
        "seed",
        "series_a",
        "series_b",
        "series_c_plus",
        "growth",
        "any",
      ],
      investor_source_type: [
        "vc_fund",
        "angel",
        "corporate_venture",
        "family_office",
        "accelerator",
        "corporate_innovation",
      ],
      network_user_type: [
        "entrepreneur_first_time",
        "entrepreneur_serial",
        "entrepreneur_proven",
        "entrepreneur_executive",
        "investor",
        "government",
        "corporate_leader",
        "mentor_advisor",
        "service_provider",
      ],
      recommendation_type: [
        "match",
        "opportunity",
        "next_move",
        "signal_update",
      ],
      visibility_level: [
        "public",
        "network_only",
        "connections_only",
        "private",
      ],
    },
  },
} as const
