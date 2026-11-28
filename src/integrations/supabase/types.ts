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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      access_grants: {
        Row: {
          created_at: string
          expires_at: string | null
          granted_by: string
          id: string
          product: string
          reason: string
          revoked_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at?: string | null
          granted_by: string
          id?: string
          product: string
          reason: string
          revoked_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          granted_by?: string
          id?: string
          product?: string
          reason?: string
          revoked_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      admin_audit: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: Json
          id: string
          reason: string
          subject_id: string | null
        }
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: Json
          id?: string
          reason?: string
          subject_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: Json
          id?: string
          reason?: string
          subject_id?: string | null
        }
        Relationships: []
      }
      admin_memberships: {
        Row: {
          active: boolean
          permissions: string[]
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          permissions?: string[]
          role: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          permissions?: string[]
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_notice_reads: {
        Row: {
          event_key: string
          read_at: string
          user_id: string
        }
        Insert: {
          event_key: string
          read_at?: string
          user_id: string
        }
        Update: {
          event_key?: string
          read_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_settings: {
        Row: {
          data: Json
          domain: string
          updated_at: string
          updated_by: string
          version: number
        }
        Insert: {
          data?: Json
          domain: string
          updated_at?: string
          updated_by: string
          version?: number
        }
        Update: {
          data?: Json
          domain?: string
          updated_at?: string
          updated_by?: string
          version?: number
        }
        Relationships: []
      }
      ai_usage: {
        Row: {
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      commercial_orders: {
        Row: {
          amount: number
          created_at: string
          currency: string
          due_at: string | null
          fulfillment_status: string
          id: string
          internal_notes: string
          product: string
          provider_reference: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency: string
          due_at?: string | null
          fulfillment_status?: string
          id?: string
          internal_notes?: string
          product: string
          provider_reference?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          due_at?: string | null
          fulfillment_status?: string
          id?: string
          internal_notes?: string
          product?: string
          provider_reference?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      community_announcements: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          state: string
          title: string
          updated_at: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          state?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          state?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_announcements_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_revisions: {
        Row: {
          author_id: string
          created_at: string
          data: Json
          id: string
          state: string
        }
        Insert: {
          author_id: string
          created_at?: string
          data?: Json
          id?: string
          state?: string
        }
        Update: {
          author_id?: string
          created_at?: string
          data?: Json
          id?: string
          state?: string
        }
        Relationships: []
      }
      crm_notes: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          kind: string
          user_id: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          kind?: string
          user_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          kind?: string
          user_id?: string
        }
        Relationships: []
      }
      job_applications: {
        Row: {
          company: string
          created_at: string
          id: string
          link: string
          next_action: string
          next_action_at: string | null
          notes: string
          resume_id: string | null
          role: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company?: string
          created_at?: string
          id?: string
          link?: string
          next_action?: string
          next_action_at?: string | null
          notes?: string
          resume_id?: string | null
          role?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company?: string
          created_at?: string
          id?: string
          link?: string
          next_action?: string
          next_action_at?: string | null
          notes?: string
          resume_id?: string | null
          role?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      member_materials: {
        Row: {
          content: Json
          id: string
          product: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content?: Json
          id?: string
          product: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          content?: Json
          id?: string
          product?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      member_notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          title: string
          user_id: string
        }
        Insert: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          goal: string
          id: string
          name: string
          onboarding_complete: boolean
          photo_path: string | null
          preferences: Json
          professional_area: string
          professional_status: string
          story: Json
          suspended: boolean
          trajectory: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          goal?: string
          id: string
          name?: string
          onboarding_complete?: boolean
          photo_path?: string | null
          preferences?: Json
          professional_area?: string
          professional_status?: string
          story?: Json
          suspended?: boolean
          trajectory?: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          goal?: string
          id?: string
          name?: string
          onboarding_complete?: boolean
          photo_path?: string | null
          preferences?: Json
          professional_area?: string
          professional_status?: string
          story?: Json
          suspended?: boolean
          trajectory?: Json
          updated_at?: string
        }
        Relationships: []
      }
      projetos_autorais: {
        Row: {
          accent: string
          alt_text: string
          archived: boolean
          category: string
          created_at: string
          creator: string
          description: string
          href: string | null
          id: string
          meta: string | null
          poster_path: string | null
          published: boolean
          sort_order: number
          subtitle: string
          tags: string[]
          title: string
          updated_at: string
          video_path: string | null
          video_url: string | null
          year: string
        }
        Insert: {
          accent?: string
          alt_text?: string
          archived?: boolean
          category?: string
          created_at?: string
          creator?: string
          description?: string
          href?: string | null
          id?: string
          meta?: string | null
          poster_path?: string | null
          published?: boolean
          sort_order?: number
          subtitle?: string
          tags?: string[]
          title: string
          updated_at?: string
          video_path?: string | null
          video_url?: string | null
          year?: string
        }
        Update: {
          accent?: string
          alt_text?: string
          archived?: boolean
          category?: string
          created_at?: string
          creator?: string
          description?: string
          href?: string | null
          id?: string
          meta?: string | null
          poster_path?: string | null
          published?: boolean
          sort_order?: number
          subtitle?: string
          tags?: string[]
          title?: string
          updated_at?: string
          video_path?: string | null
          video_url?: string | null
          year?: string
        }
        Relationships: []
      }
      resume_adaptations: {
        Row: {
          created_at: string
          id: string
          job_description: string
          job_title: string
          resume_id: string
          suggestions: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          job_description: string
          job_title?: string
          resume_id: string
          suggestions: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          job_description?: string
          job_title?: string
          resume_id?: string
          suggestions?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resume_adaptations_resume_id_fkey"
            columns: ["resume_id"]
            isOneToOne: false
            referencedRelation: "resumes"
            referencedColumns: ["id"]
          },
        ]
      }
      resumes: {
        Row: {
          content: string
          created_at: string
          data: Json | null
          id: string
          job_title: string | null
          model: string | null
          score: number | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content?: string
          created_at?: string
          data?: Json | null
          id?: string
          job_title?: string | null
          model?: string | null
          score?: number | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          data?: Json | null
          id?: string
          job_title?: string | null
          model?: string | null
          score?: number | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          data: Json
          id: string
          updated_at: string
        }
        Insert: {
          data?: Json
          id?: string
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      story_suggestions: {
        Row: {
          chapter: string
          created_at: string
          field: string
          id: string
          original: string
          status: string
          suggestion: string
          user_id: string
        }
        Insert: {
          chapter?: string
          created_at?: string
          field?: string
          id?: string
          original?: string
          status?: string
          suggestion?: string
          user_id: string
        }
        Update: {
          chapter?: string
          created_at?: string
          field?: string
          id?: string
          original?: string
          status?: string
          suggestion?: string
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          current_period_end: string
          plan: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean
          current_period_end: string
          plan?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          current_period_end?: string
          plan?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      support_internal_notes: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          ticket_id: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          ticket_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_internal_notes_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_messages: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          ticket_id: string
        }
        Insert: {
          author_id?: string
          body: string
          created_at?: string
          id?: string
          ticket_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string
          created_at: string
          id: string
          priority: string
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        Insert: {
          assigned_to?: string | null
          category?: string
          created_at?: string
          id?: string
          priority?: string
          status?: string
          subject: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          assigned_to?: string | null
          category?: string
          created_at?: string
          id?: string
          priority?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_can: {
        Args: { action_name: string; module_name: string }
        Returns: boolean
      }
      cancel_my_subscription: { Args: never; Returns: undefined }
      central_member_page: {
        Args: {
          account_state?: string
          page_number?: number
          search_text?: string
        }
        Returns: Json
      }
      central_operational_report: {
        Args: { module_id: string; period_from: string; period_to: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_premium: { Args: { _user_id: string }; Returns: boolean }
      member_account_active: { Args: never; Returns: boolean }
      member_has_product: {
        Args: { member: string; product_code: string }
        Returns: boolean
      }
      mutate_admin_record: { Args: { payload: Json }; Returns: undefined }
      project_display_config: { Args: never; Returns: Json }
      publish_admin_content: {
        Args: { document: Json; should_publish: boolean }
        Returns: undefined
      }
      reorder_authorial_projects: {
        Args: { project_ids: string[] }
        Returns: undefined
      }
      save_admin_settings: {
        Args: { _data: Json; _domain: string; _version: number }
        Returns: undefined
      }
      save_community_announcement: { Args: { payload: Json }; Returns: string }
      support_options: { Args: never; Returns: Json }
      update_support_operation: { Args: { payload: Json }; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
