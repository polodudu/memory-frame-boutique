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
      faq_items: {
        Row: {
          active: boolean
          answer: string
          id: string
          question: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          answer: string
          id?: string
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          answer?: string
          id?: string
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      frame_models: {
        Row: {
          active: boolean
          created_at: string
          currency: string
          id: string
          image_path: string | null
          name: string
          price_cents: number
          reference_price_cents: number | null
          sort_order: number
          updated_at: string
          visual: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          currency?: string
          id?: string
          image_path?: string | null
          name: string
          price_cents: number
          reference_price_cents?: number | null
          sort_order?: number
          updated_at?: string
          visual: string
        }
        Update: {
          active?: boolean
          created_at?: string
          currency?: string
          id?: string
          image_path?: string | null
          name?: string
          price_cents?: number
          reference_price_cents?: number | null
          sort_order?: number
          updated_at?: string
          visual?: string
        }
        Relationships: []
      }
      frame_sizes: {
        Row: {
          active: boolean
          created_at: string
          height: number
          id: string
          label: string
          sort_order: number
          surcharge_cents: number
          unit: string
          updated_at: string
          width: number
        }
        Insert: {
          active?: boolean
          created_at?: string
          height: number
          id?: string
          label: string
          sort_order?: number
          surcharge_cents?: number
          unit?: string
          updated_at?: string
          width: number
        }
        Update: {
          active?: boolean
          created_at?: string
          height?: number
          id?: string
          label?: string
          sort_order?: number
          surcharge_cents?: number
          unit?: string
          updated_at?: string
          width?: number
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          alt: string
          description: string
          key: string
          label: string
          sort_order: number
          storage_path: string | null
          updated_at: string
        }
        Insert: {
          alt?: string
          description?: string
          key: string
          label: string
          sort_order?: number
          storage_path?: string | null
          updated_at?: string
        }
        Update: {
          alt?: string
          description?: string
          key?: string
          label?: string
          sort_order?: number
          storage_path?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      order_confirmation_emails: {
        Row: {
          created_at: string
          last_error: string | null
          sent_at: string | null
          status: string
          stripe_checkout_session_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          last_error?: string | null
          sent_at?: string | null
          status?: string
          stripe_checkout_session_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          last_error?: string | null
          sent_at?: string | null
          status?: string
          stripe_checkout_session_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          frame_model_id: string | null
          frame_size_id: string | null
          id: string
          memory_id: string | null
          memory_personalization_url: string | null
          memory_public_url: string | null
          memory_status: string
          model_name: string
          order_number: string
          personalization_status: string
          photo_path: string | null
          shipping_address: string | null
          size_label: string | null
          status: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id: string | null
          stripe_payment_intent_id: string | null
          updated_at: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          frame_model_id?: string | null
          frame_size_id?: string | null
          id?: string
          memory_id?: string | null
          memory_personalization_url?: string | null
          memory_public_url?: string | null
          memory_status?: string
          model_name: string
          order_number?: string
          personalization_status?: string
          photo_path?: string | null
          shipping_address?: string | null
          size_label?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          frame_model_id?: string | null
          frame_size_id?: string | null
          id?: string
          memory_id?: string | null
          memory_personalization_url?: string | null
          memory_public_url?: string | null
          memory_status?: string
          model_name?: string
          order_number?: string
          personalization_status?: string
          photo_path?: string | null
          shipping_address?: string | null
          size_label?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_frame_model_id_fkey"
            columns: ["frame_model_id"]
            isOneToOne: false
            referencedRelation: "frame_models"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_sections: {
        Row: {
          active: boolean
          created_at: string
          eyebrow: string
          id: string
          items: Json
          note: string
          sort_order: number
          subtitle: string
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          eyebrow?: string
          id?: string
          items?: Json
          note?: string
          sort_order?: number
          subtitle?: string
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          eyebrow?: string
          id?: string
          items?: Json
          note?: string
          sort_order?: number
          subtitle?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          key: string
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          key: string
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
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
      admin_exists: { Args: never; Returns: boolean }
      claim_first_admin: { Args: never; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
      order_status:
        | "pending"
        | "paid"
        | "personalization"
        | "production"
        | "shipped"
        | "delivered"
        | "cancelled"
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
      app_role: ["admin"],
      order_status: [
        "pending",
        "paid",
        "personalization",
        "production",
        "shipped",
        "delivered",
        "cancelled",
      ],
    },
  },
} as const
