/**
 * CafeLoop database types (Phase 2 schema).
 *
 * Hand-maintained to mirror supabase/migrations/*.sql exactly. When the
 * Supabase CLI is available, regenerate/compare with:
 *   npx supabase gen types typescript --project-id <ref> > src/types/database.ts
 *
 * Notes:
 *  - Numeric columns map to `number` (PostgREST returns JSON numbers).
 *  - `order_items.line_total` is a generated column (read-only).
 *  - Internal trigger functions and RLS helpers are intentionally not part of
 *    the callable RPC surface type except for the helpers listed below.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      themes: {
        Row: {
          id: string;
          name: string;
          tagline: string | null;
          category: string;
          description: string | null;
          is_premium: boolean;
          sort_order: number;
          tokens: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          tagline?: string | null;
          category: string;
          description?: string | null;
          is_premium?: boolean;
          sort_order?: number;
          tokens: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          tagline?: string | null;
          category?: string;
          description?: string | null;
          is_premium?: boolean;
          sort_order?: number;
          tokens?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [

        ];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          role: Database["public"]["Enums"]["user_role"];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [

        ];
      };
      cafes: {
        Row: {
          id: string;
          owner_id: string;
          slug: string;
          name: string;
          tagline: string | null;
          description: string | null;
          logo_url: string | null;
          cover_url: string | null;
          phone: string | null;
          email: string | null;
          address: string | null;
          city: string | null;
          country: string | null;
          currency: string;
          tax_rate: number;
          timezone: string;
          is_active: boolean;
          accepts_orders: boolean;
          theme_id: string;
          theme_overrides: Json | null;
          subscription_plan: Database["public"]["Enums"]["subscription_plan"];
          subscription_status: Database["public"]["Enums"]["subscription_status"];
          trial_ends_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          slug: string;
          name: string;
          tagline?: string | null;
          description?: string | null;
          logo_url?: string | null;
          cover_url?: string | null;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          city?: string | null;
          country?: string | null;
          currency?: string;
          tax_rate?: number;
          timezone?: string;
          is_active?: boolean;
          accepts_orders?: boolean;
          theme_id?: string;
          theme_overrides?: Json | null;
          subscription_plan?: Database["public"]["Enums"]["subscription_plan"];
          subscription_status?: Database["public"]["Enums"]["subscription_status"];
          trial_ends_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          slug?: string;
          name?: string;
          tagline?: string | null;
          description?: string | null;
          logo_url?: string | null;
          cover_url?: string | null;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          city?: string | null;
          country?: string | null;
          currency?: string;
          tax_rate?: number;
          timezone?: string;
          is_active?: boolean;
          accepts_orders?: boolean;
          theme_id?: string;
          theme_overrides?: Json | null;
          subscription_plan?: Database["public"]["Enums"]["subscription_plan"];
          subscription_status?: Database["public"]["Enums"]["subscription_status"];
          trial_ends_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cafes_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cafes_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "themes"
            referencedColumns: ["id"]
          }
        ];
      };
      cafe_members: {
        Row: {
          cafe_id: string;
          user_id: string;
          role: Database["public"]["Enums"]["cafe_role"];
          created_at: string;
        };
        Insert: {
          cafe_id: string;
          user_id: string;
          role?: Database["public"]["Enums"]["cafe_role"];
          created_at?: string;
        };
        Update: {
          cafe_id?: string;
          user_id?: string;
          role?: Database["public"]["Enums"]["cafe_role"];
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cafe_members_cafe_id_fkey"
            columns: ["cafe_id"]
            isOneToOne: false
            referencedRelation: "cafes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cafe_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ];
      };
      categories: {
        Row: {
          id: string;
          cafe_id: string;
          name: string;
          description: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          cafe_id: string;
          name: string;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          cafe_id?: string;
          name?: string;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "categories_cafe_id_fkey"
            columns: ["cafe_id"]
            isOneToOne: false
            referencedRelation: "cafes"
            referencedColumns: ["id"]
          }
        ];
      };
      products: {
        Row: {
          id: string;
          cafe_id: string;
          category_id: string | null;
          name: string;
          description: string | null;
          price: number;
          image_url: string | null;
          is_veg: boolean;
          is_available: boolean;
          is_featured: boolean;
          sort_order: number;
          tags: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          cafe_id: string;
          category_id?: string | null;
          name: string;
          description?: string | null;
          price: number;
          image_url?: string | null;
          is_veg?: boolean;
          is_available?: boolean;
          is_featured?: boolean;
          sort_order?: number;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          cafe_id?: string;
          category_id?: string | null;
          name?: string;
          description?: string | null;
          price?: number;
          image_url?: string | null;
          is_veg?: boolean;
          is_available?: boolean;
          is_featured?: boolean;
          sort_order?: number;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_cafe_id_fkey"
            columns: ["cafe_id"]
            isOneToOne: false
            referencedRelation: "cafes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          }
        ];
      };
      customers: {
        Row: {
          id: string;
          cafe_id: string;
          user_id: string | null;
          name: string;
          phone: string;
          email: string | null;
          total_orders: number;
          total_spent: number;
          loyalty_points: number;
          first_order_at: string | null;
          last_order_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          cafe_id: string;
          user_id?: string | null;
          name: string;
          phone: string;
          email?: string | null;
          total_orders?: number;
          total_spent?: number;
          loyalty_points?: number;
          first_order_at?: string | null;
          last_order_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          cafe_id?: string;
          user_id?: string | null;
          name?: string;
          phone?: string;
          email?: string | null;
          total_orders?: number;
          total_spent?: number;
          loyalty_points?: number;
          first_order_at?: string | null;
          last_order_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "customers_cafe_id_fkey"
            columns: ["cafe_id"]
            isOneToOne: false
            referencedRelation: "cafes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ];
      };
      loyalty_settings: {
        Row: {
          cafe_id: string;
          is_enabled: boolean;
          points_per_currency: number;
          min_order_amount: number;
          redeem_value_per_point: number;
          updated_at: string;
        };
        Insert: {
          cafe_id: string;
          is_enabled?: boolean;
          points_per_currency?: number;
          min_order_amount?: number;
          redeem_value_per_point?: number;
          updated_at?: string;
        };
        Update: {
          cafe_id?: string;
          is_enabled?: boolean;
          points_per_currency?: number;
          min_order_amount?: number;
          redeem_value_per_point?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "loyalty_settings_cafe_id_fkey"
            columns: ["cafe_id"]
            isOneToOne: true
            referencedRelation: "cafes"
            referencedColumns: ["id"]
          }
        ];
      };
      loyalty_rewards: {
        Row: {
          id: string;
          cafe_id: string;
          name: string;
          description: string | null;
          points_cost: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          cafe_id: string;
          name: string;
          description?: string | null;
          points_cost: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          cafe_id?: string;
          name?: string;
          description?: string | null;
          points_cost?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "loyalty_rewards_cafe_id_fkey"
            columns: ["cafe_id"]
            isOneToOne: false
            referencedRelation: "cafes"
            referencedColumns: ["id"]
          }
        ];
      };
      orders: {
        Row: {
          id: string;
          cafe_id: string;
          order_number: string;
          customer_id: string | null;
          customer_name: string;
          customer_phone: string | null;
          table_number: string | null;
          notes: string | null;
          status: Database["public"]["Enums"]["order_status"];
          subtotal: number;
          tax: number;
          discount: number;
          total: number;
          points_earned: number;
          points_awarded_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          cafe_id: string;
          order_number: string;
          customer_id?: string | null;
          customer_name?: string;
          customer_phone?: string | null;
          table_number?: string | null;
          notes?: string | null;
          status?: Database["public"]["Enums"]["order_status"];
          subtotal?: number;
          tax?: number;
          discount?: number;
          total?: number;
          points_earned?: number;
          points_awarded_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          cafe_id?: string;
          order_number?: string;
          customer_id?: string | null;
          customer_name?: string;
          customer_phone?: string | null;
          table_number?: string | null;
          notes?: string | null;
          status?: Database["public"]["Enums"]["order_status"];
          subtotal?: number;
          tax?: number;
          discount?: number;
          total?: number;
          points_earned?: number;
          points_awarded_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_cafe_id_fkey"
            columns: ["cafe_id"]
            isOneToOne: false
            referencedRelation: "cafes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          }
        ];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          cafe_id: string;
          product_id: string | null;
          product_name: string;
          unit_price: number;
          quantity: number;
          line_total: number;
          notes: string | null;
        };
        Insert: {
          id?: string;
          order_id: string;
          cafe_id: string;
          product_id?: string | null;
          product_name: string;
          unit_price: number;
          quantity: number;
          notes?: string | null;
        };
        Update: {
          id?: string;
          order_id?: string;
          cafe_id?: string;
          product_id?: string | null;
          product_name?: string;
          unit_price?: number;
          quantity?: number;
          notes?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_cafe_id_fkey"
            columns: ["cafe_id"]
            isOneToOne: false
            referencedRelation: "cafes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          }
        ];
      };
      loyalty_transactions: {
        Row: {
          id: string;
          cafe_id: string;
          customer_id: string;
          order_id: string | null;
          type: Database["public"]["Enums"]["loyalty_tx_type"];
          points: number;
          balance_after: number;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          cafe_id: string;
          customer_id: string;
          order_id?: string | null;
          type: Database["public"]["Enums"]["loyalty_tx_type"];
          points: number;
          balance_after: number;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          cafe_id?: string;
          customer_id?: string;
          order_id?: string | null;
          type?: Database["public"]["Enums"]["loyalty_tx_type"];
          points?: number;
          balance_after?: number;
          note?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "loyalty_transactions_cafe_id_fkey"
            columns: ["cafe_id"]
            isOneToOne: false
            referencedRelation: "cafes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          }
        ];
      };
      subscriptions: {
        Row: {
          id: string;
          cafe_id: string;
          plan: Database["public"]["Enums"]["subscription_plan"];
          status: Database["public"]["Enums"]["subscription_status"];
          amount: number;
          currency: string;
          started_at: string;
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          cafe_id: string;
          plan?: Database["public"]["Enums"]["subscription_plan"];
          status?: Database["public"]["Enums"]["subscription_status"];
          amount?: number;
          currency?: string;
          started_at?: string;
          current_period_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          cafe_id?: string;
          plan?: Database["public"]["Enums"]["subscription_plan"];
          status?: Database["public"]["Enums"]["subscription_status"];
          amount?: number;
          currency?: string;
          started_at?: string;
          current_period_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subscriptions_cafe_id_fkey"
            columns: ["cafe_id"]
            isOneToOne: true
            referencedRelation: "cafes"
            referencedColumns: ["id"]
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_cafe: {
        Args: {
          p_name: string;
          p_slug: string;
          p_theme_id?: string;
          p_tagline?: string | null;
          p_description?: string | null;
          p_phone?: string | null;
          p_email?: string | null;
          p_address?: string | null;
          p_city?: string | null;
          p_country?: string | null;
          p_currency?: string;
          p_timezone?: string;
        };
        Returns: Database["public"]["Tables"]["cafes"]["Row"];
      };
      is_cafe_active: {
        Args: { p_cafe_id: string };
        Returns: boolean;
      };
      is_cafe_member: {
        Args: { p_cafe_id: string };
        Returns: boolean;
      };
      is_cafe_owner: {
        Args: { p_cafe_id: string };
        Returns: boolean;
      };
      is_super_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      try_uuid: {
        Args: { p_text: string };
        Returns: string | null;
      };
    };
    Enums: {
      cafe_role: "owner" | "staff";
      loyalty_tx_type: "earn" | "redeem" | "adjust";
      order_status: "pending" | "accepted" | "preparing" | "ready" | "completed" | "cancelled";
      subscription_plan: "starter" | "growth" | "scale";
      subscription_status: "trialing" | "active" | "past_due" | "cancelled";
      user_role: "super_admin" | "cafe_owner" | "staff" | "customer";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

// Convenience aliases used across the app.
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update'];
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T];
