/**
 * CafeLoop domain types.
 *
 * These mirror the PostgreSQL schema defined in `supabase/migrations`.
 * Column-accurate row types (including the tables and enums added in Phase 2)
 * live in `./database.ts`, which types the Supabase client. Keep the two in
 * sync when the schema changes.
 */

export const USER_ROLES = ['super_admin', 'cafe_owner', 'staff', 'customer'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const CAFE_MEMBER_ROLES = ['owner', 'staff'] as const;
export type CafeMemberRole = (typeof CAFE_MEMBER_ROLES)[number];

export const ORDER_STATUSES = [
  'pending',
  'accepted',
  'preparing',
  'ready',
  'completed',
  'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const LOYALTY_TX_TYPES = ['earn', 'redeem', 'adjust'] as const;
export type LoyaltyTxType = (typeof LOYALTY_TX_TYPES)[number];

export const SUBSCRIPTION_PLANS = ['starter', 'growth', 'scale'] as const;
export type SubscriptionPlan = (typeof SUBSCRIPTION_PLANS)[number];

export const SUBSCRIPTION_STATUSES = ['trialing', 'active', 'past_due', 'cancelled'] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Cafe {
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
  theme_overrides: Record<string, unknown> | null;
  subscription_plan: SubscriptionPlan;
  subscription_status: SubscriptionStatus;
  trial_ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  cafe_id: string;
  name: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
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
}

export interface Order {
  id: string;
  cafe_id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string | null;
  table_number: string | null;
  notes: string | null;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  points_earned: number;
  points_awarded_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  cafe_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  notes: string | null;
}

export interface Customer {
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
}

export interface LoyaltySettings {
  cafe_id: string;
  is_enabled: boolean;
  points_per_currency: number;
  min_order_amount: number;
  redeem_value_per_point: number;
  updated_at: string;
}

export interface LoyaltyReward {
  id: string;
  cafe_id: string;
  name: string;
  description: string | null;
  points_cost: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoyaltyTransaction {
  id: string;
  cafe_id: string;
  customer_id: string;
  order_id: string | null;
  type: LoyaltyTxType;
  points: number;
  balance_after: number;
  note: string | null;
  created_at: string;
}

export interface Subscription {
  id: string;
  cafe_id: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  amount: number;
  currency: string;
  started_at: string;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}
