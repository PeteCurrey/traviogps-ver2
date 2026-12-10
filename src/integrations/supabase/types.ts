// WARNING: this file does not describe the database it is pointed at.
//
// It was generated as though the estate-to-fleet purge had already run. It has
// not. Checked against the live REST API on 2026-12-10, this file is wrong in
// both directions:
//
//   claimed, but absent    vehicle_make, vehicle_model, vehicle_year,
//                          vehicle_value, vehicle_type, installation_address,
//                          installation_postcode, keyless_entry,
//                          overnight_storage, existing_tracker,
//                          preferred_contact_time
//   present, but omitted   leads.property_id, leads.valuation_address,
//                          leads.valuation_postcode, leads.valuation_bedrooms,
//                          leads.valuation_property_type
//   wrong enum             lead_type is enquiry | general | valuation | viewing
//                          here, not enquiry | quote | demo | general
//
// Code written against it compiles and then fails with a 400 at runtime. That
// is how the fleet quote form and the admin market-trends query both broke.
// Until the migrations in supabase/migrations are applied and this file is
// regenerated, prefer src/lib/leads.ts, which checks the shape at runtime.
// docs/estate-purge-runbook.md has the regeneration step.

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
      blog_posts: {
        Row: {
          author_id: string | null
          category: string | null
          content: string | null
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          is_published: boolean
          meta_description: string | null
          meta_title: string | null
          published_at: string | null
          slug: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          category?: string | null
          content?: string | null
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          is_published?: boolean
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug: string
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          category?: string | null
          content?: string | null
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          is_published?: boolean
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      campaign_analytics: {
        Row: {
          campaign_id: string | null
          created_at: string
          event_data: Json
          event_type: string
          id: string
          lead_id: string | null
          recorded_at: string
          user_id: string | null
          visitor_id: string | null
        }
        Insert: {
          campaign_id?: string | null
          created_at?: string
          event_data?: Json
          event_type: string
          id?: string
          lead_id?: string | null
          recorded_at?: string
          user_id?: string | null
          visitor_id?: string | null
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          event_data?: Json
          event_type?: string
          id?: string
          lead_id?: string | null
          recorded_at?: string
          user_id?: string | null
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_analytics_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_analytics_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      competitor_logs: {
        Row: {
          competitor_id: string
          created_at: string
          data: Json | null
          description: string | null
          id: string
          importance_score: number | null
          is_reviewed: boolean | null
          log_type: string
          reviewed_by: string | null
          title: string
        }
        Insert: {
          competitor_id: string
          created_at?: string
          data?: Json | null
          description?: string | null
          id?: string
          importance_score?: number | null
          is_reviewed?: boolean | null
          log_type: string
          reviewed_by?: string | null
          title: string
        }
        Update: {
          competitor_id?: string
          created_at?: string
          data?: Json | null
          description?: string | null
          id?: string
          importance_score?: number | null
          is_reviewed?: boolean | null
          log_type?: string
          reviewed_by?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitor_logs_competitor_id_fkey"
            columns: ["competitor_id"]
            isOneToOne: false
            referencedRelation: "competitors"
            referencedColumns: ["id"]
          },
        ]
      }
      competitors: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          last_checked_at: string | null
          logo_url: string | null
          monitoring_enabled: boolean | null
          name: string
          updated_at: string
          website_url: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          last_checked_at?: string | null
          logo_url?: string | null
          monitoring_enabled?: boolean | null
          name: string
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          last_checked_at?: string | null
          logo_url?: string | null
          monitoring_enabled?: boolean | null
          name?: string
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      content_drafts: {
        Row: {
          ai_model: string | null
          ai_prompt: string | null
          auto_publish: boolean | null
          content: string
          content_type: Database["public"]["Enums"]["content_type"]
          created_at: string
          created_by: string | null
          engagement_score: number | null
          id: string
          keywords: string[] | null
          meta_description: string | null
          published_at: string | null
          review_notes: string | null
          reviewed_by: string | null
          scheduled_for: string | null
          status: Database["public"]["Enums"]["content_status"]
          target_platform: string | null
          title: string
          updated_at: string
        }
        Insert: {
          ai_model?: string | null
          ai_prompt?: string | null
          auto_publish?: boolean | null
          content: string
          content_type: Database["public"]["Enums"]["content_type"]
          created_at?: string
          created_by?: string | null
          engagement_score?: number | null
          id?: string
          keywords?: string[] | null
          meta_description?: string | null
          published_at?: string | null
          review_notes?: string | null
          reviewed_by?: string | null
          scheduled_for?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          target_platform?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          ai_model?: string | null
          ai_prompt?: string | null
          auto_publish?: boolean | null
          content?: string
          content_type?: Database["public"]["Enums"]["content_type"]
          created_at?: string
          created_by?: string | null
          engagement_score?: number | null
          id?: string
          keywords?: string[] | null
          meta_description?: string | null
          published_at?: string | null
          review_notes?: string | null
          reviewed_by?: string | null
          scheduled_for?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          target_platform?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_campaigns: {
        Row: {
          audience_segment: string | null
          click_count: number | null
          content: string
          created_at: string
          created_by: string | null
          id: string
          name: string
          open_count: number | null
          preview_text: string | null
          recipient_count: number | null
          scheduled_for: string | null
          sent_at: string | null
          sent_count: number | null
          status: Database["public"]["Enums"]["content_status"]
          subject: string
          template: string | null
          unsubscribe_count: number | null
          updated_at: string
        }
        Insert: {
          audience_segment?: string | null
          click_count?: number | null
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          open_count?: number | null
          preview_text?: string | null
          recipient_count?: number | null
          scheduled_for?: string | null
          sent_at?: string | null
          sent_count?: number | null
          status?: Database["public"]["Enums"]["content_status"]
          subject: string
          template?: string | null
          unsubscribe_count?: number | null
          updated_at?: string
        }
        Update: {
          audience_segment?: string | null
          click_count?: number | null
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          open_count?: number | null
          preview_text?: string | null
          recipient_count?: number | null
          scheduled_for?: string | null
          sent_at?: string | null
          sent_count?: number | null
          status?: Database["public"]["Enums"]["content_status"]
          subject?: string
          template?: string | null
          unsubscribe_count?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      lead_scores: {
        Row: {
          calculated_at: string
          id: string
          last_activity_at: string | null
          lead_id: string
          score: number
          score_breakdown: Json
          urgency_level: string | null
        }
        Insert: {
          calculated_at?: string
          id?: string
          last_activity_at?: string | null
          lead_id: string
          score?: number
          score_breakdown?: Json
          urgency_level?: string | null
        }
        Update: {
          calculated_at?: string
          id?: string
          last_activity_at?: string | null
          lead_id?: string
          score?: number
          score_breakdown?: Json
          urgency_level?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_scores_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          assigned_to: string | null
          contacted_at: string | null
          created_at: string
          email: string
          existing_tracker: string | null
          keyless_entry: string | null
          overnight_storage: string | null
          preferred_contact_time: string | null
          first_name: string
          id: string
          last_name: string
          lead_type: Database["public"]["Enums"]["lead_type"]
          message: string | null
          notes: string | null
          phone: string | null
          source: string | null
          status: Database["public"]["Enums"]["lead_status"]
          updated_at: string
          installation_address: string | null
          installation_postcode: string | null
          vehicle_make: string | null
          vehicle_model: string | null
          vehicle_type: Database["public"]["Enums"]["vehicle_type"] | null
          vehicle_value: number | null
          vehicle_year: number | null
        }
        Insert: {
          assigned_to?: string | null
          contacted_at?: string | null
          created_at?: string
          email: string
          existing_tracker?: string | null
          keyless_entry?: string | null
          overnight_storage?: string | null
          preferred_contact_time?: string | null
          first_name: string
          id?: string
          last_name: string
          lead_type?: Database["public"]["Enums"]["lead_type"]
          message?: string | null
          notes?: string | null
          phone?: string | null
          source?: string | null
          status?: Database["public"]["Enums"]["lead_status"]
          updated_at?: string
          installation_address?: string | null
          installation_postcode?: string | null
          vehicle_make?: string | null
          vehicle_model?: string | null
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"] | null
          vehicle_value?: number | null
          vehicle_year?: number | null
        }
        Update: {
          assigned_to?: string | null
          contacted_at?: string | null
          created_at?: string
          email?: string
          existing_tracker?: string | null
          keyless_entry?: string | null
          overnight_storage?: string | null
          preferred_contact_time?: string | null
          first_name?: string
          id?: string
          last_name?: string
          lead_type?: Database["public"]["Enums"]["lead_type"]
          message?: string | null
          notes?: string | null
          phone?: string | null
          source?: string | null
          status?: Database["public"]["Enums"]["lead_status"]
          updated_at?: string
          installation_address?: string | null
          installation_postcode?: string | null
          vehicle_make?: string | null
          vehicle_model?: string | null
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"] | null
          vehicle_value?: number | null
          vehicle_year?: number | null
        }
        Relationships: [
        ]
      }
      market_trends: {
        Row: {
          action_notes: string | null
          action_taken: boolean | null
          ai_analysis: string | null
          area: string | null
          created_at: string
          data: Json | null
          description: string | null
          id: string
          impact_level: string | null
          is_actionable: boolean | null
          recorded_at: string
          source: string | null
          source_url: string | null
          title: string
          trend_type: string
        }
        Insert: {
          action_notes?: string | null
          action_taken?: boolean | null
          ai_analysis?: string | null
          area?: string | null
          created_at?: string
          data?: Json | null
          description?: string | null
          id?: string
          impact_level?: string | null
          is_actionable?: boolean | null
          recorded_at?: string
          source?: string | null
          source_url?: string | null
          title: string
          trend_type: string
        }
        Update: {
          action_notes?: string | null
          action_taken?: boolean | null
          ai_analysis?: string | null
          area?: string | null
          created_at?: string
          data?: Json | null
          description?: string | null
          id?: string
          impact_level?: string | null
          is_actionable?: boolean | null
          recorded_at?: string
          source?: string | null
          source_url?: string | null
          title?: string
          trend_type?: string
        }
        Relationships: []
      }
      marketing_notifications: {
        Row: {
          created_at: string
          id: string
          is_dismissed: boolean | null
          is_read: boolean | null
          link: string | null
          message: string
          notification_type: Database["public"]["Enums"]["notification_type"]
          priority: Database["public"]["Enums"]["notification_priority"]
          related_id: string | null
          related_type: string | null
          title: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_dismissed?: boolean | null
          is_read?: boolean | null
          link?: string | null
          message: string
          notification_type: Database["public"]["Enums"]["notification_type"]
          priority?: Database["public"]["Enums"]["notification_priority"]
          related_id?: string | null
          related_type?: string | null
          title: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_dismissed?: boolean | null
          is_read?: boolean | null
          link?: string | null
          message?: string
          notification_type?: Database["public"]["Enums"]["notification_type"]
          priority?: Database["public"]["Enums"]["notification_priority"]
          related_id?: string | null
          related_type?: string | null
          title?: string
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          job_title: string | null
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          job_title?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          job_title?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      seo_analytics: {
        Row: {
          click_through_rate: number | null
          clicks: number | null
          created_at: string
          current_rank: number | null
          data_source: string | null
          difficulty_score: number | null
          id: string
          impressions: number | null
          keyword: string | null
          page_url: string
          previous_rank: number | null
          recorded_at: string
          search_volume: number | null
        }
        Insert: {
          click_through_rate?: number | null
          clicks?: number | null
          created_at?: string
          current_rank?: number | null
          data_source?: string | null
          difficulty_score?: number | null
          id?: string
          impressions?: number | null
          keyword?: string | null
          page_url: string
          previous_rank?: number | null
          recorded_at?: string
          search_volume?: number | null
        }
        Update: {
          click_through_rate?: number | null
          clicks?: number | null
          created_at?: string
          current_rank?: number | null
          data_source?: string | null
          difficulty_score?: number | null
          id?: string
          impressions?: number | null
          keyword?: string | null
          page_url?: string
          previous_rank?: number | null
          recorded_at?: string
          search_volume?: number | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          id?: string
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      social_posts: {
        Row: {
          content: string
          created_at: string
          created_by: string | null
          engagement_data: Json | null
          external_post_id: string | null
          id: string
          media_urls: string[] | null
          platform: string
          published_at: string | null
          scheduled_for: string | null
          status: string
          updated_at: string
        }
        Insert: {
          content: string
          created_at?: string
          created_by?: string | null
          engagement_data?: Json | null
          external_post_id?: string | null
          id?: string
          media_urls?: string[] | null
          platform: string
          published_at?: string | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string | null
          engagement_data?: Json | null
          external_post_id?: string | null
          id?: string
          media_urls?: string[] | null
          platform?: string
          published_at?: string | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
        ]
      }
      team_members: {
        Row: {
          bio: string | null
          created_at: string
          display_order: number | null
          email: string | null
          full_name: string
          id: string
          image: string | null
          is_published: boolean
          job_title: string
          linkedin_url: string | null
          phone: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          bio?: string | null
          created_at?: string
          display_order?: number | null
          email?: string | null
          full_name: string
          id?: string
          image?: string | null
          is_published?: boolean
          job_title: string
          linkedin_url?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          display_order?: number | null
          email?: string | null
          full_name?: string
          id?: string
          image?: string | null
          is_published?: boolean
          job_title?: string
          linkedin_url?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          author_image: string | null
          author_location: string | null
          author_name: string
          created_at: string
          display_order: number | null
          id: string
          is_featured: boolean
          is_published: boolean
          quote: string
          rating: number
          updated_at: string
        }
        Insert: {
          author_image?: string | null
          author_location?: string | null
          author_name: string
          created_at?: string
          display_order?: number | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          quote: string
          rating?: number
          updated_at?: string
        }
        Update: {
          author_image?: string | null
          author_location?: string | null
          author_name?: string
          created_at?: string
          display_order?: number | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          quote?: string
          rating?: number
          updated_at?: string
        }
        Relationships: [
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visitor_sessions: {
        Row: {
          created_at: string
          device_type: string | null
          id: string
          pages_viewed: Json
          referrer: string | null
          search_queries: Json
          session_end: string | null
          session_start: string
          user_id: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          visitor_id: string
        }
        Insert: {
          created_at?: string
          device_type?: string | null
          id?: string
          pages_viewed?: Json
          referrer?: string | null
          search_queries?: Json
          session_end?: string | null
          session_start?: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitor_id: string
        }
        Update: {
          created_at?: string
          device_type?: string | null
          id?: string
          pages_viewed?: Json
          referrer?: string | null
          search_queries?: Json
          session_end?: string | null
          session_start?: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitor_id?: string
        }
        Relationships: []
      }
      website_analytics: {
        Row: {
          avg_time_on_page: number | null
          bounce_rate: number | null
          conversions: number | null
          created_at: string
          date: string
          id: string
          leads_generated: number | null
          page_path: string
          page_title: string | null
          page_views: number | null
          unique_visitors: number | null
          visitors: number | null
        }
        Insert: {
          avg_time_on_page?: number | null
          bounce_rate?: number | null
          conversions?: number | null
          created_at?: string
          date: string
          id?: string
          leads_generated?: number | null
          page_path: string
          page_title?: string | null
          page_views?: number | null
          unique_visitors?: number | null
          visitors?: number | null
        }
        Update: {
          avg_time_on_page?: number | null
          bounce_rate?: number | null
          conversions?: number | null
          created_at?: string
          date?: string
          id?: string
          leads_generated?: number | null
          page_path?: string
          page_title?: string | null
          page_views?: number | null
          unique_visitors?: number | null
          visitors?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "agent" | "viewer"
      content_status:
        | "draft"
        | "pending_review"
        | "approved"
        | "published"
        | "rejected"
        | "scheduled"
      content_type:
        | "blog_post"
        | "social_facebook"
        | "social_instagram"
        | "social_twitter"
        | "social_linkedin"
        | "email_campaign"
      lead_status: "new" | "contacted" | "qualified" | "converted" | "closed"
      lead_type: "enquiry" | "quote" | "demo" | "general"
      vehicle_type:
        | "supercar"
        | "luxury-suv"
        | "motorhome"
        | "caravan"
        | "motorcycle"
        | "classic-car"
        | "other"
      notification_priority: "low" | "medium" | "high" | "urgent"
      notification_type:
        | "competitor_change"
        | "market_trend"
        | "seo_alert"
        | "content_ready"
        | "system"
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
      app_role: ["admin", "agent", "viewer"],
      content_status: [
        "draft",
        "pending_review",
        "approved",
        "published",
        "rejected",
        "scheduled",
      ],
      content_type: [
        "blog_post",
        "social_facebook",
        "social_instagram",
        "social_twitter",
        "social_linkedin",
        "email_campaign",
      ],
      lead_status: ["new", "contacted", "qualified", "converted", "closed"],
      lead_type: ["enquiry", "quote", "demo", "general"],
      vehicle_type: [
        "supercar",
        "luxury-suv",
        "motorhome",
        "caravan",
        "motorcycle",
        "classic-car",
        "other",
      ],
      notification_priority: ["low", "medium", "high", "urgent"],
      notification_type: [
        "competitor_change",
        "market_trend",
        "seo_alert",
        "content_ready",
        "system",
      ],
    },
  },
} as const
